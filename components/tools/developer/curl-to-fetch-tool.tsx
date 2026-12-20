"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import {
  fieldLabel,
  ghostButton,
  monoOutput,
  primaryButton,
  secondaryButton,
  textArea,
} from "@/components/tools/shared/form-styles";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

const EXAMPLE = `curl -X POST https://api.example.com/users \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -d '{"name":"Alice","role":"admin"}'`;

function tokenize(command: string): string[] {
  const normalized = command.replace(/\\\r?\n/g, " ").replace(/`\r?\n/g, " ");
  const tokens: string[] = [];
  let current = "";
  let quote: '"' | "'" | null = null;
  let hasToken = false;

  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized[i];
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else if (ch === "\\" && quote === '"' && i + 1 < normalized.length) {
        i += 1;
        current += normalized[i];
      } else {
        current += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      hasToken = true;
    } else if (/\s/.test(ch)) {
      if (hasToken) {
        tokens.push(current);
        current = "";
        hasToken = false;
      }
    } else if (ch === "\\" && i + 1 < normalized.length) {
      i += 1;
      current += normalized[i];
      hasToken = true;
    } else {
      current += ch;
      hasToken = true;
    }
  }
  if (hasToken) tokens.push(current);
  return tokens;
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

type ParsedCurl = {
  url: string;
  method: string;
  headers: Record<string, string>;
  data: string[];
  form: [string, string][];
};

function parseCurl(command: string): ParsedCurl {
  const tokens = tokenize(command.trim());
  if (tokens.length === 0 || tokens[0].toLowerCase() !== "curl") {
    throw new Error("Paste a command that starts with curl. Example: curl https://example.com");
  }
  const parsed: ParsedCurl = { url: "", method: "", headers: {}, data: [], form: [] };
  let skipNext = false;

  const take = (index: number): string => {
    const value = tokens[index + 1] ?? "";
    skipNext = true;
    return value;
  };

  for (let i = 1; i < tokens.length; i += 1) {
    if (skipNext) {
      skipNext = false;
      continue;
    }
    const token = tokens[i];
    if (!token.startsWith("-")) {
      if (!parsed.url) parsed.url = token;
      continue;
    }

    const addHeader = (raw: string) => {
      const idx = raw.indexOf(":");
      if (idx > 0) {
        parsed.headers[raw.slice(0, idx).trim()] = raw.slice(idx + 1).trim();
      }
    };

    if (token === "-X" || token === "--request") {
      parsed.method = take(i).toUpperCase();
    } else if (token === "-H" || token === "--header") {
      addHeader(take(i));
    } else if (
      token === "-d" ||
      token === "--data" ||
      token === "--data-raw" ||
      token === "--data-binary" ||
      token === "--data-urlencode"
    ) {
      parsed.data.push(take(i));
    } else if (token === "--data-ascii") {
      parsed.data.push(take(i));
    } else if (token === "-u" || token === "--user") {
      parsed.headers["Authorization"] = `Basic ${utf8ToBase64(take(i))}`;
    } else if (token === "-A" || token === "--user-agent") {
      parsed.headers["User-Agent"] = take(i);
    } else if (token === "-b" || token === "--cookie") {
      parsed.headers["Cookie"] = take(i);
    } else if (token === "-F" || token === "--form") {
      const raw = take(i);
      const eq = raw.indexOf("=");
      if (eq > 0) parsed.form.push([raw.slice(0, eq), raw.slice(eq + 1)]);
    } else if (token === "--url") {
      parsed.url = take(i);
    } else if (
      [
        "-o",
        "--output",
        "-m",
        "--max-time",
        "--connect-timeout",
        "--retry",
        "-e",
        "--referer",
      ].includes(token)
    ) {
      take(i);
    } else if (token.startsWith("--") && token.includes("=")) {
      // flag with inline value, ignore
    }
  }

  if (!parsed.url) {
    throw new Error("No URL found. Add a URL after curl, like: curl https://example.com");
  }
  if (!parsed.method) {
    parsed.method = parsed.data.length > 0 || parsed.form.length > 0 ? "POST" : "GET";
  }
  return parsed;
}

function buildFetchCode(parsed: ParsedCurl): string {
  const { url, method, headers, data, form } = parsed;
  const parts: string[] = [];

  const hasBody = form.length > 0 || data.length > 0;
  let bodyExpr = "";
  if (form.length > 0) {
    parts.push("const formData = new FormData();");
    for (const [key, value] of form) {
      parts.push(`formData.append(${JSON.stringify(key)}, ${JSON.stringify(value)});`);
    }
    parts.push("");
    bodyExpr = "formData";
  } else if (data.length > 0) {
    const joined = data.join("&");
    try {
      const parsedJson: unknown = JSON.parse(joined);
      const pretty = JSON.stringify(parsedJson, null, 2)
        .split("\n")
        .map((line, idx) => (idx === 0 ? line : `  ${line}`))
        .join("\n");
      bodyExpr = `JSON.stringify(${pretty}, null, 2)`;
    } catch {
      bodyExpr = JSON.stringify(joined);
    }
  }

  const options: string[] = [];
  options.push(`  method: ${JSON.stringify(method)},`);
  const headerEntries = Object.entries(headers);
  if (headerEntries.length > 0) {
    options.push("  headers: {");
    for (const [key, value] of headerEntries) {
      options.push(`    ${JSON.stringify(key)}: ${JSON.stringify(value)},`);
    }
    options.push("  },");
  }
  if (hasBody) {
    options.push(`  body: ${bodyExpr},`);
  }

  const fetchCode = [
    `const response = await fetch(${JSON.stringify(url)}, {`,
    ...options,
    "});",
    "",
    "if (!response.ok) {",
    "  throw new Error(`Request failed with status ${response.status}`);",
    "}",
    "",
  ];

  const contentType =
    Object.entries(headers).find(([key]) => key.toLowerCase() === "content-type")?.[1] ?? "";
  const wantsJson =
    contentType.toLowerCase().includes("json") ||
    (data.length > 0 && !form.length && /^[\s]*[{[]/.test(data.join("&")));

  fetchCode.push(
    wantsJson ? "const data = await response.json();" : "const data = await response.text();",
  );
  fetchCode.push("console.log(data);");

  return [...parts, ...fetchCode].join("\n");
}

export function CurlToFetchTool() {
  const [input, setInput] = useState(EXAMPLE);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleConvert = () => {
    if (!input.trim()) {
      setError("Paste a curl command first.");
      setOutput("");
      return;
    }
    try {
      const parsed = parseCurl(input);
      setOutput(buildFetchCode(parsed));
      setError(null);
      toast.success("Converted to fetch()");
    } catch (thrown) {
      setOutput("");
      setError(thrown instanceof Error ? thrown.message : "Could not parse the curl command.");
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    const copied = await copyToClipboard(output);
    if (copied) toast.success("Copied fetch code");
    else toast.error("Copy failed. Select the code and copy it yourself.");
  };

  const handleDownload = () => {
    if (!output) return;
    downloadText(output, "fetch-request.js", "text/javascript");
    toast.success("Downloaded fetch-request.js");
  };

  const handleReset = () => {
    setInput("");
    setOutput("");
    setError(null);
    toast.success("Cleared");
  };

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="CURL COMMAND"
        action={<TryExample onLoad={() => setInput(EXAMPLE)} />}
      >
        <label className={fieldLabel}>
          Paste your curl command
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={9}
            spellCheck={false}
            placeholder="curl https://api.example.com/items"
            className={`mt-1 ${textArea}`}
          />
        </label>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={handleConvert} className={primaryButton}>
          Convert to fetch
        </button>
        <div className="flex-1" />
        <button type="button" onClick={handleReset} className={secondaryButton}>
          Reset
        </button>
      </div>

      <OutputPanel
        state={error ? "error" : output ? "success" : "idle"}
        status="READY"
        emptyIcon="⌘"
        emptyTitle="JavaScript fetch code will appear here"
        emptyHint="Paste a curl command above, then click Convert to fetch"
        errorMessage={error ?? "Could not parse the curl command."}
        action={
          <div className="flex items-center gap-1">
            <button type="button" onClick={handleCopy} className={ghostButton}>
              <Copy className="h-3 w-3" />
              Copy
            </button>
            <button type="button" onClick={handleDownload} className={ghostButton}>
              <Download className="h-3 w-3" />
              Download
            </button>
          </div>
        }
      >
        <pre className={`${monoOutput} max-h-[500px] overflow-auto`}>{output}</pre>
      </OutputPanel>
    </div>
  );
}
