"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TextareaInput } from "@/components/tools/shared/textarea-input";
import { TryExample } from "@/components/tools/shared/try-example";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { useUrlState } from "@/lib/hooks/use-url-state";
import { useToolShortcuts } from "@/lib/hooks/use-tool-shortcuts";
import { copyToClipboard } from "@/lib/utils/copy";
import { Copy, Download } from "lucide-react";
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
    throw new Error("That isn't valid Base64. Check for missing or extra characters.");
  }

  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Error("The decoded data isn't readable text. Check that you pasted Base64 text.");
  }
}

export function Base64Tool() {
  const [urlState, setUrlState] = useUrlState({
    input: "Hello, GeekTools! 🎉",
    mode: "encode",
    urlSafe: "false",
  });
  const mode = (urlState.mode === "decode" ? "decode" : "encode") as "encode" | "decode";
  const input = urlState.input;
  const urlSafe = urlState.urlSafe === "true";
  const setInput = (value: string) => setUrlState({ input: value });
  const setMode = (value: "encode" | "decode") => setUrlState({ mode: value });
  const setUrlSafe = (value: boolean) => setUrlState({ urlSafe: String(value) });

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
    const filename = mode === "encode" ? "encoded.txt" : "decoded.txt";
    downloadText(output, filename);
    toast.success(`Downloaded as ${filename}`);
  };

  const handleReset = () => {
    setInput("");
    reset();
    toast.success("Cleared");
  };

  const handleShare = async () => {
    const copied = await copyToClipboard(window.location.href);
    if (copied) {
      toast.success("Link copied — paste it anywhere");
    } else {
      toast.error("Copy failed");
    }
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

  useToolShortcuts({
    onCopy: output ? handleCopy : undefined,
    onDownload: output ? handleDownload : undefined,
    onReset: handleReset,
  });

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors disabled:opacity-50";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="BASE64"
        action={
          <div className="flex items-center gap-3">
            <TryExample onLoad={handleTryExample} />
            <button
              type="button"
              onClick={handleShare}
              className="border-line bg-card hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md border px-2 text-xs transition-colors"
            >
              <Copy className="h-3 w-3" />
              Share
            </button>
          </div>
        }
      >
        <div className="mb-3 flex gap-2">
          <button
            type="button"
            onClick={() => handleModeSwitch("encode")}
            className={`h-8 rounded-md border px-3 text-xs transition-colors ${
              mode === "encode"
                ? "border-line-strong bg-secondary text-foreground"
                : "border-line bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            Encode to Base64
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
            Decode from Base64
          </button>
        </div>

        <TextareaInput
          value={input}
          onChange={setInput}
          placeholder={
            mode === "encode"
              ? "Type or paste the text you want to encode…"
              : "Paste the Base64 text you want to read…"
          }
          hint={
            mode === "encode"
              ? "The Base64 result updates as you type."
              : "The decoded text updates as you type."
          }
          mono
          minRows={8}
          label={mode === "encode" ? "Text to encode" : "Base64 to decode"}
          id="base64-input"
          disabled={isProcessing}
        />

        {mode === "encode" ? (
          <label className="mt-3 flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={urlSafe}
              onChange={(e) => setUrlSafe(e.target.checked)}
              className="border-line bg-card accent-primary h-4 w-4 rounded border"
              disabled={isProcessing}
            />
            Make it safe for URLs (uses - and _ instead of + and /)
          </label>
        ) : null}
      </InputPanel>

      <OutputPanel
        state={state}
        status="READY"
        emptyIcon="⇄"
        emptyTitle={
          mode === "encode" ? "Encoded output will appear here" : "Decoded output will appear here"
        }
        emptyHint="Updates automatically as you type"
        errorMessage={error ?? "Unknown error"}
        processingLabel="Processing…"
        action={
          <div className="flex items-center gap-1">
            <button type="button" onClick={handleCopy} disabled={!output} className={ghostButton}>
              <Copy className="h-3 w-3" />
              Copy
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!output}
              className={ghostButton}
            >
              <Download className="h-3 w-3" />
              Download
            </button>
            <button type="button" onClick={handleReset} className={ghostButton}>
              Reset
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-2">
          <pre className="border-line bg-background max-h-[400px] overflow-auto rounded-md border p-3 font-mono text-xs break-all whitespace-pre-wrap">
            {output}
          </pre>
          <p className="text-muted-foreground text-xs">
            {output.length} characters · {formatBytes(new Blob([output]).size)}
          </p>
        </div>
      </OutputPanel>
    </div>
  );
}
