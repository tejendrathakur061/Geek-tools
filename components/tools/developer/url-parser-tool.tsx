"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import {
  cardBox,
  fieldHint,
  fieldLabel,
  ghostButton,
  secondaryButton,
  textInput,
} from "@/components/tools/shared/form-styles";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

const EXAMPLE = "https://example.com:8080/blog/post?utm_source=newsletter&tag=dev&tag=web#comments";

type ParsedUrl = {
  href: string;
  protocol: string;
  username: string;
  password: string;
  host: string;
  hostname: string;
  port: string;
  origin: string;
  pathname: string;
  search: string;
  hash: string;
  params: { key: string; value: string }[];
  addedScheme: boolean;
};

function parseUrl(raw: string): { data?: ParsedUrl; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { error: "Paste a URL to inspect." };
  let candidate = trimmed;
  let addedScheme = false;
  if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(candidate)) {
    candidate = `https://${candidate}`;
    addedScheme = true;
  }
  try {
    const url = new URL(candidate);
    const params: { key: string; value: string }[] = [];
    url.searchParams.forEach((value, key) => params.push({ key, value }));
    return {
      data: {
        href: url.href,
        protocol: url.protocol,
        username: url.username,
        password: url.password,
        host: url.host,
        hostname: url.hostname,
        port: url.port,
        origin: url.origin,
        pathname: url.pathname,
        search: url.search,
        hash: url.hash,
        params,
        addedScheme,
      },
    };
  } catch {
    return {
      error: "That does not look like a valid URL. Example: https://example.com/path?name=value",
    };
  }
}

export function UrlParserTool() {
  const [input, setInput] = useState(EXAMPLE);

  const { data, error } = useMemo(() => parseUrl(input), [input]);

  const rows = data
    ? [
        { label: "Protocol", value: data.protocol.replace(":", "") },
        { label: "Hostname", value: data.hostname },
        { label: "Port", value: data.port || "(default)" },
        { label: "Path", value: data.pathname },
        { label: "Origin", value: data.origin },
        { label: "Hash", value: data.hash || "(none)" },
        ...(data.username ? [{ label: "Username", value: data.username }] : []),
        ...(data.password ? [{ label: "Password", value: "••••••" }] : []),
      ]
    : [];

  const handleCopy = async () => {
    if (!data) return;
    const copied = await copyToClipboard(JSON.stringify(data, null, 2));
    if (copied) toast.success("Copied parsed URL as JSON");
    else toast.error("Copy failed. Select the text and copy it yourself.");
  };

  const handleDownload = () => {
    if (!data) return;
    downloadText(JSON.stringify(data, null, 2), "url-parts.json", "application/json");
    toast.success("Downloaded url-parts.json");
  };

  const handleReset = () => {
    setInput("");
    toast.success("Cleared");
  };

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="URL"
        action={<TryExample onLoad={() => setInput(EXAMPLE)} />}
      >
        <label className={fieldLabel}>
          Paste a URL
          <span className={fieldHint}>
            Works with full URLs. If there is no scheme, https:// is added for you.
          </span>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="https://example.com/path?name=value#section"
            spellCheck={false}
            className={`mt-1 ${textInput}`}
          />
        </label>
        {data?.addedScheme ? (
          <p className="mt-2 text-xs text-[#64748b] dark:text-[#94a3b8]">
            Note: https:// was added because no scheme was present.
          </p>
        ) : null}
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={handleReset} className={secondaryButton}>
          Reset
        </button>
      </div>

      <OutputPanel
        state={error ? "error" : "success"}
        status={
          data
            ? `${data.params.length} query ${data.params.length === 1 ? "param" : "params"}`
            : "READY"
        }
        emptyIcon="🔗"
        emptyTitle="URL parts will appear here"
        emptyHint="Paste a URL above"
        errorMessage={error ?? "Invalid URL."}
        action={
          <div className="flex items-center gap-1">
            <button type="button" onClick={handleCopy} className={ghostButton}>
              <Copy className="h-3 w-3" />
              Copy JSON
            </button>
            <button type="button" onClick={handleDownload} className={ghostButton}>
              <Download className="h-3 w-3" />
              Download
            </button>
          </div>
        }
      >
        {data ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {rows.map((row) => (
                <div key={row.label} className={cardBox}>
                  <p className="text-[11px] font-medium tracking-wide text-[#64748b] uppercase dark:text-[#94a3b8]">
                    {row.label}
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold break-all text-[#0f172a] dark:text-[#f8fafc]">
                    {row.value}
                  </p>
                </div>
              ))}
            </div>

            <div>
              <p className="mb-2 text-[11px] font-medium tracking-wide text-[#64748b] uppercase dark:text-[#94a3b8]">
                Query parameters
              </p>
              {data.params.length === 0 ? (
                <p className="text-sm text-[#64748b] dark:text-[#94a3b8]">
                  This URL has no query parameters.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-[#eef0f6] dark:border-[#1e293b]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#f4f7ff] dark:bg-[#0b0f19]">
                      <tr>
                        <th className="px-3 py-2 font-semibold text-[#0f172a] dark:text-[#f8fafc]">
                          Key
                        </th>
                        <th className="px-3 py-2 font-semibold text-[#0f172a] dark:text-[#f8fafc]">
                          Value
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.params.map((param, index) => (
                        <tr
                          key={`${param.key}-${index}`}
                          className="border-t border-[#eef0f6] dark:border-[#1e293b]"
                        >
                          <td className="px-3 py-2 font-mono break-all text-[#4f46e5] dark:text-[#818cf8]">
                            {param.key}
                          </td>
                          <td className="px-3 py-2 font-mono break-all text-[#0f172a] dark:text-[#f8fafc]">
                            {param.value || "(empty)"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
