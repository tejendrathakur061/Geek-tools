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
import { hashText, hashTextBase64, hashTextMd5, hexToBase64 } from "@/lib/utils/hash";

type HashResult = { hex: string; base64: string };

export function HashGeneratorTool() {
  const [input, setInput] = useState("");
  const [algorithm, setAlgorithm] = useState<"MD5" | "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512">(
    "SHA-256",
  );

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
    if (copied) toast.success("Copied");
    else toast.error("Copy failed");
  };

  const handleReset = () => {
    setInput("");
    reset();
    toast.success("Reset");
  };

  const handleTryExample = () => setInput("The quick brown fox jumps over the lazy dog");

  return (
    <div className="flex flex-col gap-4">
      <div className="text-muted-foreground rounded-md border border-amber-500/30 bg-amber-500/5 p-3 text-xs leading-relaxed">
        <span className="text-foreground font-medium">Not for password hashing. </span>
        MD5, SHA-1, and even SHA-256 are not safe for password storage without a proper KDF (bcrypt,
        scrypt, argon2). Use these hashes for file checksums, ETag generation, deduplication, and
        content integrity — not for authentication.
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
        onChange={handleTextChange}
        placeholder="Paste text to hash…"
        mono
        minRows={6}
        label="Input"
      />
      <p className="text-muted-foreground text-xs">{input.length} characters</p>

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
          MD5 is cryptographically broken. Use for legacy compatibility only.
        </p>
      ) : null}
      {algorithm === "SHA-1" ? (
        <p className="text-muted-foreground text-xs">
          SHA-1 is cryptographically broken. Use for legacy compatibility only.
        </p>
      ) : null}

      <div>
        <p className="text-muted-foreground mb-2 font-mono text-[11px] tracking-[0.14em] uppercase">
          Output
        </p>
        {state === "processing" ? (
          <ProcessingIndicator />
        ) : state === "error" ? (
          <ErrorPanel message={error ?? "Unknown error"} />
        ) : state === "success" && data ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
                Hex
              </p>
              <pre className="border-line bg-card rounded-md border p-3 font-mono text-xs break-all">
                {data.hex}
              </pre>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
                Base64
              </p>
              <pre className="border-line bg-card rounded-md border p-3 font-mono text-xs break-all">
                {data.base64}
              </pre>
            </div>
            <p className="text-muted-foreground text-xs">
              Algorithm: {algorithm} · Input: {input.length} characters · Hash:{" "}
              {data.hex.length * 4} bits
            </p>
          </div>
        ) : (
          <OutputEmpty
            message="Hash will appear here."
            hint="Type or paste text above — hashing is automatic."
          />
        )}
      </div>

      <ActionBar onCopy={data ? handleCopy : undefined} onReset={handleReset} />
    </div>
  );
}
