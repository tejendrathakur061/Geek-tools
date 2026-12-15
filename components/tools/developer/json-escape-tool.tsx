"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

const EXAMPLE = 'Hello\nGeekTools "demo"';

export function JsonEscapeTool() {
  const [mode, setMode] = useState<"escape" | "unescape">("escape");
  const [input, setInput] = useState(EXAMPLE);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleConvert = () => {
    try {
      if (mode === "escape") {
        setOutput(JSON.stringify(input));
        toast.success("Text escaped for JSON");
      } else {
        const parsed = JSON.parse(input);
        if (typeof parsed !== "string") {
          throw new Error(
            "This isn't a JSON string. Wrap your text in double quotes and try again.",
          );
        }
        setOutput(parsed);
        toast.success("Text unescaped from JSON");
      }
      setError(null);
    } catch (e) {
      const detail = e instanceof Error ? e.message : String(e);
      setError(
        mode === "unescape" && detail.includes("double quotes")
          ? detail
          : `That isn't valid JSON. ${detail}. Fix it and try again.`,
      );
      setOutput("");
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
    setError(null);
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
        sublabel="JSON"
        action={
          <TryExample
            onLoad={() => {
              setMode("escape");
              setInput(EXAMPLE);
              setOutput("");
              setError(null);
            }}
          />
        }
      >
        <div className="mb-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode("escape")}
            className={`h-8 rounded-md border px-3 text-xs transition-colors ${
              mode === "escape"
                ? "border-line-strong bg-secondary text-foreground"
                : "border-line bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            Escape for JSON
          </button>
          <button
            type="button"
            onClick={() => setMode("unescape")}
            className={`h-8 rounded-md border px-3 text-xs transition-colors ${
              mode === "unescape"
                ? "border-line-strong bg-secondary text-foreground"
                : "border-line bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            Unescape from JSON
          </button>
        </div>

        <label className="flex flex-col gap-1 text-xs font-medium">
          {mode === "escape" ? "Text to escape" : "JSON string to unescape"}
          <span className="text-muted-foreground font-normal">
            {mode === "escape"
              ? "Wraps your text as a JSON string with quotes and escapes."
              : "Reads a quoted JSON string and returns the plain text inside."}
          </span>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === "escape"
                ? "Type or paste your text here…"
                : 'Paste a quoted string here, for example: "Hello\\nWorld"'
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
          {mode === "escape" ? "Escape text for JSON" : "Unescape text from JSON"}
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
        emptyIcon="\\"
        emptyTitle="Converted text will appear here"
        emptyHint="Paste your text above, then click the convert button"
        errorMessage={error ?? "That isn't valid JSON."}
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
