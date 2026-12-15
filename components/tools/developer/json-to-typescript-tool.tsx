"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toInterface(value: any, name: string, out: string[]): string {
  if (Array.isArray(value)) {
    if (value.length === 0) return "any[]";
    const t = toInterface(value[0], name, out);
    return `${t}[]`;
  }
  if (value === null) return "null";
  if (typeof value === "string") return "string";
  if (typeof value === "number") return Number.isInteger(value) ? "number" : "number";
  if (typeof value === "boolean") return "boolean";
  if (typeof value === "object") {
    const interfaceName = name.charAt(0).toUpperCase() + name.slice(1);
    const lines: string[] = [];
    for (const key of Object.keys(value)) {
      const safeKey = /^[A-Za-z_$][\w$]*$/.test(key) ? key : `"${key}"`;
      const t = toInterface(value[key], key, out);
      lines.push(`  ${safeKey}: ${t};`);
    }
    out.push(`interface ${interfaceName} {\n${lines.join("\n")}\n}`);
    return interfaceName;
  }
  return "any";
}

const EXAMPLE_JSON = '{"name":"Alice","age":30,"isActive":true}';

export function JsonToTypeScriptTool() {
  const [input, setInput] = useState(EXAMPLE_JSON);
  const [rootName, setRootName] = useState("Root");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleConvert = () => {
    try {
      const parsed = JSON.parse(input);
      const out: string[] = [];
      const rootType = toInterface(parsed, rootName, out);
      const result =
        out.reverse().join("\n\n") +
        (rootType !== rootName ? `\n\ntype ${rootName} = ${rootType};` : "");
      setOutput(result);
      setError(null);
      toast.success("TypeScript generated");
    } catch (e) {
      const detail = e instanceof Error ? e.message : String(e);
      setError(`JSON isn't valid. ${detail}. Fix the JSON and try again.`);
      setOutput("");
    }
  };

  const handleCopy = async () => {
    const copied = await copyToClipboard(output);
    if (copied) toast.success("Copied to clipboard");
    else toast.error("Copy failed. Select the text and copy it yourself.");
  };

  const handleDownload = () => {
    downloadText(output, "types.ts");
    toast.success("Downloaded as types.ts");
  };

  const handleReset = () => {
    setInput("");
    setOutput("");
    setError(null);
    toast.success("Cleared");
  };

  const inputClass =
    "border-line bg-card text-foreground focus:border-line-strong h-9 w-full rounded-md border px-3 text-sm outline-none font-mono";

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="JSON"
        action={<TryExample onLoad={() => setInput(EXAMPLE_JSON)} />}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_200px]">
          <label className="flex flex-col gap-1 text-xs font-medium">
            JSON to convert
            <span className="text-muted-foreground font-normal">
              Paste JSON, or use the example above.
            </span>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Paste your JSON here, for example {"name": "Alice"}'
              rows={10}
              className="border-line bg-card text-foreground focus:border-line-strong w-full resize-y rounded-md border px-3 py-2.5 font-mono text-sm outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium">
            Name for the main type
            <span className="text-muted-foreground font-normal">
              Leave as Root if you are not sure.
            </span>
            <input
              value={rootName}
              onChange={(e) => setRootName(e.target.value)}
              placeholder="Root"
              className={inputClass}
            />
          </label>
        </div>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleConvert}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors"
        >
          Generate TypeScript
        </button>
        <div className="flex-1" />
        <button
          type="button"
          onClick={handleReset}
          className="text-muted-foreground hover:text-foreground h-9 rounded-md px-3 text-sm transition-colors"
        >
          Reset
        </button>
      </div>

      <OutputPanel
        state={error ? "error" : output ? "success" : "idle"}
        status="READY"
        emptyIcon="{ }"
        emptyTitle="TypeScript will appear here"
        emptyHint="Paste JSON above, then click Generate TypeScript"
        errorMessage={error ?? "JSON isn't valid."}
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
        <textarea
          readOnly
          value={output}
          aria-label="TypeScript output"
          rows={12}
          className="border-line bg-card text-foreground w-full resize-y rounded-md border px-3 py-2.5 font-mono text-sm outline-none"
        />
      </OutputPanel>
    </div>
  );
}
