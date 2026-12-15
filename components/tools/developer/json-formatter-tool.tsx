"use client";

import { Copy, Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ErrorPanel } from "@/components/tools/shared/error-panel";
import { ProcessingIndicator } from "@/components/tools/shared/processing-indicator";
import { TextareaInput } from "@/components/tools/shared/textarea-input";
import { TryExample } from "@/components/tools/shared/try-example";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { useToolShortcuts } from "@/lib/hooks/use-tool-shortcuts";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

function parseJson(text: string): unknown {
  if (text.trim() === "") {
    throw new Error("No JSON entered. Paste some JSON and try again.");
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`JSON isn't valid. ${message}. Fix the error and try again.`);
  }
}

function countTopLevelKeys(value: unknown): number {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return 0;
  }

  return Object.keys(value as Record<string, unknown>).length;
}

const EXAMPLE_JSON =
  '{"name":"Alice","age":30,"hobbies":["reading","hiking"],"address":{"city":"Mumbai","pincode":"400001"}}';

export function JsonFormatterTool() {
  const [input, setInput] = useState(EXAMPLE_JSON);

  const handleTryExample = () => setInput(EXAMPLE_JSON);
  const { state, result, error, run, reset } = useToolState<string>();

  const isProcessing = state === "processing";
  const hasResult = state === "success" && typeof result === "string";
  const currentOutput = typeof result === "string" ? result : input;

  const handleFormat = () => run(() => JSON.stringify(parseJson(input), null, 2));

  const handleMinify = () => run(() => JSON.stringify(parseJson(input)));

  const handleValidate = () =>
    run(() => {
      const parsed = parseJson(input);
      const keyCount = countTopLevelKeys(parsed);

      return `Valid JSON · ${keyCount} top-level ${keyCount === 1 ? "key" : "keys"}`;
    });

  const handleCopy = async () => {
    const copied = await copyToClipboard(currentOutput);

    if (copied) {
      toast.success("Copied to clipboard");
    } else {
      toast.error("Copy failed");
    }
  };

  const handleDownload = () => {
    downloadText(currentOutput, "formatted.json", "application/json");
    toast.success("Downloaded");
  };

  const handleReset = () => {
    setInput("");
    reset();
    toast.success("Cleared");
  };

  useToolShortcuts({
    onCopy: handleCopy,
    onDownload: handleDownload,
    onReset: handleReset,
    onPrimary: handleFormat,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="border-line bg-card rounded-md border p-4 md:p-6">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
              INPUT
            </span>
            <span className="text-muted-foreground/40 font-mono text-[10px]">JSON</span>
          </div>
          <TryExample onLoad={handleTryExample} />
        </div>

        <TextareaInput
          value={input}
          onChange={setInput}
          placeholder='{"hello": "world"}'
          mono
          minRows={12}
          id="json-input"
          ariaLabel="JSON input"
          ariaInvalid={state === "error"}
        />

        <p className="text-muted-foreground/60 mt-2 font-mono text-[10px]">
          {input.length} characters
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleFormat}
          disabled={isProcessing}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-50"
        >
          Format
        </button>
        <button
          type="button"
          onClick={handleMinify}
          disabled={isProcessing}
          className="border-line bg-card hover:bg-secondary h-9 rounded-md border px-4 text-sm transition-colors disabled:opacity-50"
        >
          Minify
        </button>
        <button
          type="button"
          onClick={handleValidate}
          disabled={isProcessing}
          className="border-line bg-card hover:bg-secondary h-9 rounded-md border px-4 text-sm transition-colors disabled:opacity-50"
        >
          Validate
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

      <div className="border-line bg-card rounded-md border p-4 md:p-6">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
              OUTPUT
            </span>
            {hasResult ? (
              <span className="text-muted-foreground/40 font-mono text-[10px]">· READY</span>
            ) : null}
          </div>

          {hasResult ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleCopy}
                className="text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors"
              >
                <Copy className="h-3 w-3" />
                Copy
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors"
              >
                <Download className="h-3 w-3" />
                Download
              </button>
            </div>
          ) : null}
        </div>

        {state === "processing" ? <ProcessingIndicator label="Formatting…" /> : null}

        {state === "error" ? <ErrorPanel message={error ?? "Unknown error"} /> : null}

        {hasResult ? (
          <pre className="border-line bg-background max-h-[500px] overflow-auto rounded-md border p-3 font-mono text-xs break-all whitespace-pre-wrap">
            {result}
          </pre>
        ) : null}

        {state === "idle" ? (
          <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <div className="text-muted-foreground/30 font-mono text-4xl tracking-tighter">
              {"{ }"}
            </div>
            <p className="text-muted-foreground text-xs">Your formatted JSON will appear here</p>
            <p className="text-muted-foreground/60 font-mono text-[10px]">
              Click Format, Minify, or Validate above
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
