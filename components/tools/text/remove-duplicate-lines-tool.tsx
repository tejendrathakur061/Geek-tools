"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
import { TextareaInput } from "@/components/tools/shared/textarea-input";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

const EXAMPLE = "apple\nbanana\napple\ncherry\nbanana\ndate";

export function RemoveDuplicateLinesTool() {
  const [input, setInput] = useState(EXAMPLE);
  const [caseSensitive, setCaseSensitive] = useState(true);
  const [trimLines, setTrimLines] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);

  const output = input
    ? (() => {
        const seen = new Set<string>();
        const lines = input.split(/\r?\n/);
        const result: string[] = [];
        for (const rawLine of lines) {
          const line = trimLines ? rawLine.trim() : rawLine;
          if (removeEmpty && line === "") continue;
          const key = caseSensitive ? line : line.toLowerCase();
          if (seen.has(key)) continue;
          seen.add(key);
          result.push(line);
        }
        return result.join("\n");
      })()
    : "";

  const handleCopy = async () => {
    const copied = await copyToClipboard(output);
    if (copied) toast.success("Copied to clipboard");
    else toast.error("Copy failed. Select the text and copy it yourself.");
  };

  const handleDownload = () => {
    downloadText(output, "unique-lines.txt");
    toast.success("Downloaded as unique-lines.txt");
  };

  const handleReset = () => {
    setInput("");
    setCaseSensitive(true);
    setTrimLines(true);
    setRemoveEmpty(true);
    toast.success("Cleared");
  };

  const handleTryExample = () => {
    setInput(EXAMPLE);
    setCaseSensitive(true);
    setTrimLines(true);
    setRemoveEmpty(true);
  };

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-8 items-center gap-1 rounded-md px-2.5 text-xs transition-colors";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="TEXT"
        action={
          <div className="flex items-center gap-3">
            <TryExample onLoad={handleTryExample} />
            <button type="button" onClick={handleReset} className={ghostButton}>
              Reset
            </button>
          </div>
        }
      >
        <TextareaInput
          value={input}
          onChange={setInput}
          placeholder="Paste your list here — one item per line…"
          hint="Repeated lines are removed automatically."
          mono
          minRows={10}
          label="Your list"
          id="duplicate-lines-input"
        />

        <div className="mt-3">
          <AdvancedOptions label="More options">
            <div className="border-line bg-background/50 flex flex-wrap gap-4 rounded-md border p-3">
              <label className="flex min-h-10 items-center gap-2 text-xs sm:min-h-0">
                <input
                  type="checkbox"
                  checked={caseSensitive}
                  onChange={(e) => setCaseSensitive(e.target.checked)}
                  className="border-line bg-card accent-primary h-4 w-4 rounded border"
                />
                Match upper and lowercase exactly
              </label>
              <label className="flex min-h-10 items-center gap-2 text-xs sm:min-h-0">
                <input
                  type="checkbox"
                  checked={trimLines}
                  onChange={(e) => setTrimLines(e.target.checked)}
                  className="border-line bg-card accent-primary h-4 w-4 rounded border"
                />
                Trim spaces around lines
              </label>
              <label className="flex min-h-10 items-center gap-2 text-xs sm:min-h-0">
                <input
                  type="checkbox"
                  checked={removeEmpty}
                  onChange={(e) => setRemoveEmpty(e.target.checked)}
                  className="border-line bg-card accent-primary h-4 w-4 rounded border"
                />
                Remove blank lines
              </label>
            </div>
          </AdvancedOptions>
        </div>
      </InputPanel>

      <OutputPanel
        state={output ? "success" : "idle"}
        status="READY"
        emptyIcon="≡"
        emptyTitle="Your result will appear here"
        emptyHint="Paste a list above — one item per line"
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
          rows={10}
          aria-label="Unique lines output"
          className="border-line bg-background text-foreground focus:border-line-strong w-full resize-y rounded-md border px-3 py-2.5 font-mono text-sm leading-relaxed outline-none"
        />
      </OutputPanel>
    </div>
  );
}
