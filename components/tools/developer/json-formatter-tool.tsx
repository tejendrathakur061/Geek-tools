"use client";

import { Copy, Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
import { TextareaInput } from "@/components/tools/shared/textarea-input";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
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
    throw new Error(`JSON isn't valid (${message}). Fix the syntax and try again.`);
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
  const { state, result, error, run, reset } = useToolState<string>();

  const isProcessing = state === "processing";
  const hasResult = state === "success" && typeof result === "string";

  const handleFormat = async () => {
    const value = await run(() => JSON.stringify(parseJson(input), null, 2));
    if (value !== undefined) {
      toast.success("Formatted JSON");
    }
  };

  const handleMinify = async () => {
    const value = await run(() => JSON.stringify(parseJson(input)));
    if (value !== undefined) {
      toast.success("Minified JSON");
    }
  };

  const handleValidate = async () => {
    const value = await run(() => {
      const parsed = parseJson(input);
      const keyCount = countTopLevelKeys(parsed);

      return `Valid JSON · ${keyCount} top-level ${keyCount === 1 ? "key" : "keys"}`;
    });
    if (value !== undefined) {
      toast.success("JSON is valid");
    }
  };

  const handleTryExample = () => {
    setInput(EXAMPLE_JSON);
    run(() => JSON.stringify(parseJson(EXAMPLE_JSON), null, 2));
  };

  const handleCopy = async () => {
    if (!hasResult || !result) return;
    const copied = await copyToClipboard(result);

    if (copied) {
      toast.success("Copied to clipboard");
    } else {
      toast.error("Copy failed. Select the text and copy it yourself.");
    }
  };

  const handleDownload = () => {
    if (!hasResult || !result) return;
    downloadText(result, "formatted.json", "application/json");
    toast.success("Downloaded as formatted.json");
  };

  const handleReset = () => {
    setInput("");
    reset();
    toast.success("Cleared");
  };

  useToolShortcuts({
    onCopy: hasResult ? handleCopy : undefined,
    onDownload: hasResult ? handleDownload : undefined,
    onReset: handleReset,
    onPrimary: handleFormat,
  });

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-8 items-center gap-1 rounded-md px-2.5 text-xs transition-colors";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="JSON" action={<TryExample onLoad={handleTryExample} />}>
        <TextareaInput
          value={input}
          onChange={setInput}
          placeholder='Paste JSON here, like {"hello": "world"}…'
          mono
          minRows={12}
          id="json-input"
          ariaLabel="JSON input"
          ariaInvalid={state === "error"}
        />

        <p className="text-muted-foreground/60 mt-2 font-mono text-[10px]">
          {input.length} characters
        </p>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleFormat}
          disabled={isProcessing}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-10 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-50"
        >
          {isProcessing ? "Formatting…" : "Format JSON"}
        </button>

        <div className="flex-1" />

        <button
          type="button"
          onClick={handleReset}
          className="text-muted-foreground hover:text-foreground h-10 rounded-md px-3 text-sm transition-colors"
        >
          Reset
        </button>
      </div>

      <AdvancedOptions label="More options">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleMinify}
            disabled={isProcessing}
            className="border-line bg-card hover:bg-secondary h-9 rounded-md border px-3 text-xs transition-colors disabled:opacity-50"
          >
            Minify (compact)
          </button>
          <button
            type="button"
            onClick={handleValidate}
            disabled={isProcessing}
            className="border-line bg-card hover:bg-secondary h-9 rounded-md border px-3 text-xs transition-colors disabled:opacity-50"
          >
            Check if valid
          </button>
        </div>
      </AdvancedOptions>

      <OutputPanel
        state={state}
        status="READY"
        emptyIcon="{ }"
        emptyTitle="Your result will appear here"
        emptyHint="Click Format JSON above to make it easy to read"
        processingLabel="Formatting…"
        errorMessage={error ?? "Something went wrong. Check your JSON and try again."}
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
        <pre className="border-line bg-background max-h-[500px] overflow-auto rounded-md border p-3 font-mono text-xs break-all whitespace-pre-wrap">
          {result}
        </pre>
      </OutputPanel>
    </div>
  );
}
