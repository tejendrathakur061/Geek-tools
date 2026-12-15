"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
import { TextareaInput } from "@/components/tools/shared/textarea-input";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { useUrlState } from "@/lib/hooks/use-url-state";
import { useToolShortcuts } from "@/lib/hooks/use-tool-shortcuts";
import { copyToClipboard } from "@/lib/utils/copy";
import { Copy } from "lucide-react";
import { hashText, hashTextBase64, hashTextMd5, hexToBase64 } from "@/lib/utils/hash";

type HashResult = { hex: string; base64: string };

export function HashGeneratorTool() {
  const [urlState, setUrlState] = useUrlState({
    input: "The quick brown fox jumps over the lazy dog",
    algorithm: "SHA-256",
  });
  const input = urlState.input;
  const algorithm = (
    ["MD5", "SHA-1", "SHA-256", "SHA-384", "SHA-512"].includes(urlState.algorithm)
      ? urlState.algorithm
      : "SHA-256"
  ) as "MD5" | "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";
  const setInput = (value: string) => setUrlState({ input: value });
  const setAlgorithm = (value: "MD5" | "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512") =>
    setUrlState({ algorithm: value });

  const { state, result, error, run, reset } = useToolState<HashResult>();

  const data = result;

  useEffect(() => {
    if (!input) {
      reset();
      return;
    }
    const timer = setTimeout(() => {
      run(async () => {
        if (typeof crypto === "undefined" || !crypto.subtle) {
          throw new Error(
            "Web Crypto API requires a secure context (HTTPS or localhost). Open this page over HTTPS.",
          );
        }
        if (algorithm === "MD5") {
          const hex = await hashTextMd5(input);
          return { hex, base64: hexToBase64(hex) };
        }
        const [hex, base64] = await Promise.all([
          hashText(input, algorithm),
          hashTextBase64(input, algorithm),
        ]);
        return { hex, base64 };
      });
    }, 200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, algorithm]);

  const handleTextChange = (value: string) => {
    if (value.length > 100000) {
      toast.warning("Very large input — hashing may take a moment");
    }
    setInput(value);
  };

  const handleCopy = async () => {
    if (!data) return;
    const copied = await copyToClipboard(data.hex);
    if (copied) toast.success("Copied hash to clipboard");
    else toast.error("Copy failed. Select the hash and copy it yourself.");
  };

  const handleReset = () => {
    setInput("");
    reset();
    toast.success("Cleared");
  };

  const handleTryExample = () => setInput("The quick brown fox jumps over the lazy dog");

  const handleShare = async () => {
    const copied = await copyToClipboard(window.location.href);
    if (copied) {
      toast.success("Link copied — paste it anywhere");
    } else {
      toast.error("Copy failed");
    }
  };

  useToolShortcuts({ onCopy: data ? handleCopy : undefined, onReset: handleReset });

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors disabled:opacity-50";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="HASH"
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
        <div className="text-muted-foreground mb-3 rounded-md border border-amber-500/30 bg-amber-500/5 p-3 text-xs leading-relaxed">
          <span className="text-foreground font-medium">Not for password hashing. </span>
          MD5, SHA-1, and even SHA-256 are not safe for password storage without a proper KDF
          (bcrypt, scrypt, argon2). Use these hashes for file checksums, ETag generation,
          deduplication, and content integrity — not for authentication.
        </div>

        <TextareaInput
          value={input}
          onChange={handleTextChange}
          placeholder="Type or paste the text you want to hash…"
          hint="The hash updates as you type. SHA-256 is used by default."
          mono
          minRows={6}
          label="Text to hash"
          id="hash-input"
        />
        <p className="text-muted-foreground mt-2 text-xs">{input.length} characters</p>

        <div className="mt-3">
          <AdvancedOptions label="More options">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium">Hash type</span>
              <div className="flex flex-wrap gap-2">
                {(["MD5", "SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const).map((alg) => (
                  <button
                    key={alg}
                    type="button"
                    onClick={() => setAlgorithm(alg)}
                    className={`h-8 rounded-md border px-3 text-xs transition-colors ${
                      algorithm === alg
                        ? "border-line-strong bg-secondary text-foreground font-medium"
                        : "border-line bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {alg}
                  </button>
                ))}
              </div>

              {algorithm === "MD5" ? (
                <p className="text-muted-foreground text-xs">
                  MD5 is no longer secure. Use it only for old systems.
                </p>
              ) : null}
              {algorithm === "SHA-1" ? (
                <p className="text-muted-foreground text-xs">
                  SHA-1 is no longer secure. Use it only for old systems.
                </p>
              ) : null}
            </div>
          </AdvancedOptions>
        </div>
      </InputPanel>

      <OutputPanel
        state={state}
        status="READY"
        emptyIcon="#"
        emptyTitle="Your hash will appear here"
        emptyHint="Type or paste text above — the hash updates by itself"
        errorMessage={error ?? "Unknown error"}
        action={
          <div className="flex items-center gap-1">
            <button type="button" onClick={handleCopy} disabled={!data} className={ghostButton}>
              <Copy className="h-3 w-3" />
              Copy
            </button>
            <button type="button" onClick={handleReset} className={ghostButton}>
              Reset
            </button>
          </div>
        }
      >
        {data ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
                Hex
              </p>
              <pre className="border-line bg-background rounded-md border p-3 font-mono text-xs break-all">
                {data.hex}
              </pre>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
                Base64
              </p>
              <pre className="border-line bg-background rounded-md border p-3 font-mono text-xs break-all">
                {data.base64}
              </pre>
            </div>
            <p className="text-muted-foreground text-xs">
              Algorithm: {algorithm} · Input: {input.length} characters · Hash:{" "}
              {data.hex.length * 4} bits
            </p>
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
