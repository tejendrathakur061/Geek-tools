"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ActionBar } from "@/components/tools/shared/action-bar";
import { ErrorPanel } from "@/components/tools/shared/error-panel";
import { OutputEmpty } from "@/components/tools/shared/output-empty";
import { ProcessingIndicator } from "@/components/tools/shared/processing-indicator";
import { TextareaInput } from "@/components/tools/shared/textarea-input";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";
import { formatBytes } from "@/lib/utils/format";

export function UrlEncoderTool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [scope, setScope] = useState<"component" | "full">("component");
  const [input, setInput] = useState("");

  const { state, result, error, run, reset } = useToolState<string>();

  const isProcessing = state === "processing";
  const output = typeof result === "string" ? result : "";

  const handleModeSwitch = (next: "encode" | "decode") => {
    if (next === mode) return;
    setMode(next);
  };

  const handleTryExample = () => {
    setMode("encode");
    setScope("component");
    setInput("https://example.com/search?q=hello world&category=all&sort=recent");
  };

  const handleCopy = async () => {
    const copied = await copyToClipboard(output);
    if (copied) {
      toast.success("Copied to clipboard");
    } else {
      toast.error("Copy failed");
    }
  };

  const handleDownload = () => {
    downloadText(output, mode === "encode" ? "encoded.txt" : "decoded.txt");
    toast.success("Downloaded");
  };

  const handleReset = () => {
    setInput("");
    reset();
    toast.success("Reset");
  };

  useEffect(() => {
    if (input.trim() === "") {
      reset();
      return;
    }
    const timer = setTimeout(() => {
      run(() => {
        if (mode === "encode") {
          return scope === "component" ? encodeURIComponent(input) : encodeURI(input);
        }
        try {
          return decodeURIComponent(input);
        } catch (thrown) {
          const message = thrown instanceof Error ? thrown.message : String(thrown);
          throw new Error(`Invalid percent-encoding: ${message}`);
        }
      });
    }, 200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, mode, scope]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleModeSwitch("encode")}
          className={`h-8 rounded-md border px-3 text-xs transition-colors ${
            mode === "encode"
              ? "border-line-strong bg-secondary text-foreground"
              : "border-line bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          Encode
        </button>
        <button
          type="button"
          onClick={() => handleModeSwitch("decode")}
          className={`h-8 rounded-md border px-3 text-xs transition-colors ${
            mode === "decode"
              ? "border-line-strong bg-secondary text-foreground"
              : "border-line bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          Decode
        </button>
      </div>

      {mode === "encode" ? (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setScope("component")}
              className={`h-8 rounded-md border px-3 text-xs transition-colors ${
                scope === "component"
                  ? "border-line-strong bg-secondary text-foreground"
                  : "border-line bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              Component
            </button>
            <button
              type="button"
              onClick={() => setScope("full")}
              className={`h-8 rounded-md border px-3 text-xs transition-colors ${
                scope === "full"
                  ? "border-line-strong bg-secondary text-foreground"
                  : "border-line bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              Full URL
            </button>
          </div>
          <p className="text-muted-foreground text-xs">
            {scope === "component"
              ? "Encodes all special characters except A-Z a-z 0-9 - _ . ! ~ * ' ( ). Use for query params and path segments."
              : "Preserves reserved URL characters like : / ? & = #. Use to encode a complete URL without breaking its structure."}
          </p>
        </div>
      ) : null}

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
        placeholder={
          mode === "encode" ? "Text or URL to encode…" : "Percent-encoded text to decode…"
        }
        mono
        minRows={8}
        label="Input"
        disabled={isProcessing}
      />

      <ActionBar
        onCopy={output ? handleCopy : undefined}
        onDownload={output ? handleDownload : undefined}
        onReset={handleReset}
        copyDisabled={isProcessing || !output}
        downloadDisabled={isProcessing || !output}
      />

      <div>
        <p className="text-muted-foreground mb-2 font-mono text-[11px] tracking-[0.14em] uppercase">
          Output
        </p>
        {state === "processing" ? (
          <ProcessingIndicator />
        ) : state === "error" ? (
          <ErrorPanel message={error ?? "Unknown error"} />
        ) : state === "success" && output ? (
          <div className="flex flex-col gap-2">
            <pre className="border-line bg-card max-h-[400px] overflow-auto rounded-md border p-3 font-mono text-xs break-all whitespace-pre-wrap">
              {output}
            </pre>
            <p className="text-muted-foreground text-xs">
              {output.length} characters · {formatBytes(new Blob([output]).size)}
            </p>
          </div>
        ) : (
          <OutputEmpty
            message={
              mode === "encode"
                ? "Encoded output will appear here."
                : "Decoded output will appear here."
            }
            hint="Updates automatically as you type."
          />
        )}
      </div>
    </div>
  );
}
