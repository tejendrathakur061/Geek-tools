"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { TextareaInput } from "@/components/tools/shared/textarea-input";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { useUrlState } from "@/lib/hooks/use-url-state";
import { useToolShortcuts } from "@/lib/hooks/use-tool-shortcuts";
import { copyToClipboard } from "@/lib/utils/copy";
import { Copy, Download } from "lucide-react";
import { downloadText } from "@/lib/utils/download";
import { formatBytes } from "@/lib/utils/format";

export function UrlEncoderTool() {
  const [urlState, setUrlState] = useUrlState({
    input: "https://example.com/search?q=hello world&lang=en&sort=recent",
    mode: "encode",
    scope: "component",
  });
  const mode = (urlState.mode === "decode" ? "decode" : "encode") as "encode" | "decode";
  const scope = (urlState.scope === "full" ? "full" : "component") as "component" | "full";
  const input = urlState.input;
  const setInput = (value: string) => setUrlState({ input: value });
  const setMode = (value: "encode" | "decode") => setUrlState({ mode: value });
  const setScope = (value: "component" | "full") => setUrlState({ scope: value });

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
    setInput("https://example.com/search?q=hello world&lang=en&sort=recent");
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
        } catch {
          throw new Error(
            "This isn't valid encoded text. Check for a % followed by two letters or digits.",
          );
        }
      });
    }, 200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, mode, scope]);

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
        sublabel="URL"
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
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleModeSwitch("encode")}
            className={`h-8 rounded-md border px-3 text-xs transition-colors ${
              mode === "encode"
                ? "border-line-strong bg-secondary text-foreground"
                : "border-line bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            Encode for URL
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
            Decode from URL
          </button>
        </div>

        {mode === "encode" ? (
          <div className="mb-3 flex flex-col gap-2">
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
                Text part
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
                Whole URL
              </button>
            </div>
            <p className="text-muted-foreground text-xs">
              {scope === "component"
                ? "Turns every special character into a safe code. Use for one value, like a search term."
                : "Keeps URL symbols like : / ? & = so a full link still works."}
            </p>
          </div>
        ) : null}

        <TextareaInput
          value={input}
          onChange={setInput}
          placeholder={
            mode === "encode"
              ? "Type or paste a URL or text to encode…"
              : "Paste the encoded text to decode…"
          }
          hint="The result updates as you type."
          mono
          minRows={8}
          label={mode === "encode" ? "Text or URL to encode" : "Encoded text to decode"}
          id="url-encoder-input"
          disabled={isProcessing}
        />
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
