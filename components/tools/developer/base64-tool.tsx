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

function encodeBase64(input: string, urlSafe: boolean): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  let output = btoa(binary);
  if (urlSafe) {
    output = output.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  return output;
}

function decodeBase64(input: string): string {
  const cleaned = input.replace(/\s+/g, "");
  let normalized = cleaned.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4;
  if (pad !== 0) {
    normalized += "=".repeat(4 - pad);
  }

  let binary: string;
  try {
    binary = atob(normalized);
  } catch {
    throw new Error("Invalid base64 input");
  }

  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Error("Decoded data is not valid UTF-8 text");
  }
}

export function Base64Tool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("");
  const [urlSafe, setUrlSafe] = useState(false);

  const { state, result, error, run, reset } = useToolState<string>();

  const isProcessing = state === "processing";
  const output = typeof result === "string" ? result : "";

  const handleModeSwitch = (next: "encode" | "decode") => {
    if (next === mode) return;
    setMode(next);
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

  const handleTryExample = () => {
    setMode("encode");
    setInput("Hello, GeekTools! 🎉");
  };

  useEffect(() => {
    if (input.trim() === "") {
      reset();
      return;
    }
    const timer = setTimeout(() => {
      run(() => {
        if (mode === "encode") return encodeBase64(input, urlSafe);
        return decodeBase64(input);
      });
    }, 200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, mode, urlSafe]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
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
        placeholder={mode === "encode" ? "Text to encode…" : "Base64 to decode…"}
        mono
        minRows={8}
        label="Input"
        disabled={isProcessing}
      />

      {mode === "encode" ? (
        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={urlSafe}
            onChange={(e) => setUrlSafe(e.target.checked)}
            className="border-line bg-card accent-primary h-4 w-4 rounded border"
            disabled={isProcessing}
          />
          URL-safe variant (replaces + and / with - and _, removes =)
        </label>
      ) : null}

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
