"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

function encodeEntities(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function decodeEntities(input: string): string {
  if (typeof document === "undefined") return input;
  const textarea = document.createElement("textarea");
  textarea.innerHTML = input;
  return textarea.value;
}

const EXAMPLE = "<p>Hello & welcome to GeekTools!</p>";

export function HtmlEntityTool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState(EXAMPLE);
  const [output, setOutput] = useState("");

  const handleConvert = () => {
    if (mode === "encode") {
      setOutput(encodeEntities(input));
      toast.success("HTML encoded");
    } else {
      setOutput(decodeEntities(input));
      toast.success("Entities decoded");
    }
  };

  const handleCopy = async () => {
    const copied = await copyToClipboard(output);
    if (copied) toast.success("Copied to clipboard");
    else toast.error("Copy failed. Select the text and copy it yourself.");
  };

  const handleDownload = () => {
    downloadText(output, "output.txt");
    toast.success("Downloaded as output.txt");
  };

  const handleReset = () => {
    setInput("");
    setOutput("");
    toast.success("Cleared");
  };

  const inputClass =
    "border-line bg-card text-foreground placeholder:text-muted-foreground focus:border-line-strong w-full resize-y rounded-md border px-3 py-2.5 font-mono text-sm outline-none";

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="HTML"
        action={
          <TryExample
            onLoad={() => {
              setMode("encode");
              setInput(EXAMPLE);
            }}
          />
        }
      >
        <div className="mb-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode("encode")}
            className={`h-8 rounded-md border px-3 text-xs transition-colors ${
              mode === "encode"
                ? "border-line-strong bg-secondary text-foreground"
                : "border-line bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            Encode HTML
          </button>
          <button
            type="button"
            onClick={() => setMode("decode")}
            className={`h-8 rounded-md border px-3 text-xs transition-colors ${
              mode === "decode"
                ? "border-line-strong bg-secondary text-foreground"
                : "border-line bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            Decode HTML
          </button>
        </div>

        <label className="flex flex-col gap-1 text-xs font-medium">
          {mode === "encode" ? "HTML text to encode" : "Encoded text to decode"}
          <span className="text-muted-foreground font-normal">
            {mode === "encode"
              ? "Turns special characters like < and & into safe codes."
              : "Turns codes like &lt; back into normal characters."}
          </span>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === "encode"
                ? "Paste HTML or text here, for example: <p>Hello & welcome</p>"
                : "Paste encoded text here, for example: &lt;p&gt;Hello&lt;/p&gt;"
            }
            rows={8}
            className={inputClass}
          />
        </label>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleConvert}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors"
        >
          {mode === "encode" ? "Encode HTML entities" : "Decode HTML entities"}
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
        state={output ? "success" : "idle"}
        status="READY"
        emptyIcon="&"
        emptyTitle="Converted text will appear here"
        emptyHint="Paste text above, then click the convert button"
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
          aria-label="Converted output"
          rows={8}
          className={inputClass}
        />
      </OutputPanel>
    </div>
  );
}
