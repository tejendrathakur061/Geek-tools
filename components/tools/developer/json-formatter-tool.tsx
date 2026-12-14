"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ActionBar } from "@/components/tools/shared/action-bar";
import { ErrorPanel } from "@/components/tools/shared/error-panel";
import { ProcessingIndicator } from "@/components/tools/shared/processing-indicator";
import { TextareaInput } from "@/components/tools/shared/textarea-input";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

const controlClass =
  "text-xs px-3 h-8 rounded-md border border-line bg-card hover:bg-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

function parseJson(text: string): unknown {
  if (text.trim() === "") {
    throw new Error("Invalid JSON: the input is empty.");
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Invalid JSON: ${message}`);
  }
}

function countTopLevelKeys(value: unknown): number {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return 0;
  }

  return Object.keys(value as Record<string, unknown>).length;
}

const EXAMPLE_JSON =
  '{"name":"GeekTools","version":"1.0","features":["fast","private","free"],"config":{"theme":"dark","autoSave":true},"stats":{"tools":30,"categories":6}}';

export function JsonFormatterTool() {
  const [input, setInput] = useState("");

  const handleTryExample = () => setInput(EXAMPLE_JSON);
  const { state, result, error, run, reset } = useToolState<string>();

  const isProcessing = state === "processing";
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
    toast.success("Reset");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleFormat}
          disabled={isProcessing}
          className={controlClass}
        >
          Format
        </button>
        <button
          type="button"
          onClick={handleMinify}
          disabled={isProcessing}
          className={controlClass}
        >
          Minify
        </button>
        <button
          type="button"
          onClick={handleValidate}
          disabled={isProcessing}
          className={controlClass}
        >
          Validate
        </button>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleTryExample}
          className="text-muted-foreground hover:text-foreground text-xs underline underline-offset-4"
        >
          Try an example
        </button>
      </div>

      <TextareaInput
        value={input}
        onChange={setInput}
        minRows={14}
        mono
        placeholder='{"hello": "world"}'
        ariaInvalid={state === "error"}
      />

      <ActionBar
        onCopy={handleCopy}
        onDownload={handleDownload}
        onReset={handleReset}
        copyDisabled={isProcessing}
        downloadDisabled={isProcessing}
      />

      <div>
        {state === "success" && typeof result === "string" ? (
          <pre className="border-line bg-card max-h-[400px] overflow-auto rounded-md border p-3 font-mono text-xs break-all whitespace-pre-wrap">
            {result}
          </pre>
        ) : null}

        {state === "error" ? <ErrorPanel message={error ?? "Unknown error"} /> : null}

        {state === "processing" ? <ProcessingIndicator /> : null}

        {state === "idle" ? (
          <p className="text-muted-foreground py-8 text-center text-xs">Output will appear here.</p>
        ) : null}
      </div>
    </div>
  );
}
