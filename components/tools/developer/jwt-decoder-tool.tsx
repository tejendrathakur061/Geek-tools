"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Copy } from "lucide-react";
import { toast } from "sonner";
import { TextareaInput } from "@/components/tools/shared/textarea-input";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { useToolShortcuts } from "@/lib/hooks/use-tool-shortcuts";
import { copyToClipboard } from "@/lib/utils/copy";

type JwtResult = {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  isExpired: boolean | null;
  expiresAt: Date | null;
  issuedAt: Date | null;
  notBefore: Date | null;
};

function base64UrlDecode(str: string): string {
  let normalized = str.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4;
  if (pad !== 0) {
    normalized += "=".repeat(4 - pad);
  }

  let binary: string;
  try {
    binary = atob(normalized);
  } catch {
    throw new Error("Invalid base64url");
  }

  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

function toNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const n = Number(value);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

function decodeJwt(token: string): JwtResult {
  const parts = token.trim().split(".");
  if (parts.length !== 3) {
    throw new Error(
      `That doesn't look like a token. A token has 3 parts separated by dots, but this has ${parts.length}.`,
    );
  }

  const [headerB64, payloadB64, signature] = parts;

  let header: Record<string, unknown>;
  let payload: Record<string, unknown>;

  try {
    header = JSON.parse(base64UrlDecode(headerB64)) as Record<string, unknown>;
  } catch (thrown) {
    const message = thrown instanceof Error ? thrown.message : String(thrown);
    throw new Error(`Invalid JWT header: ${message}`);
  }

  try {
    payload = JSON.parse(base64UrlDecode(payloadB64)) as Record<string, unknown>;
  } catch (thrown) {
    const message = thrown instanceof Error ? thrown.message : String(thrown);
    throw new Error(`Invalid JWT payload: ${message}`);
  }

  const now = Math.floor(Date.now() / 1000);
  const exp = toNumber(payload.exp);
  const iat = toNumber(payload.iat);
  const nbf = toNumber(payload.nbf);

  const isExpired = exp !== null ? exp < now : null;

  return {
    header,
    payload,
    signature,
    isExpired,
    expiresAt: exp !== null ? new Date(exp * 1000) : null,
    issuedAt: iat !== null ? new Date(iat * 1000) : null,
    notBefore: nbf !== null ? new Date(nbf * 1000) : null,
  };
}

function formatAbsolute(date: Date): string {
  return date
    .toISOString()
    .replace("T", " ")
    .replace(/\.\d+Z$/, " UTC");
}

function relativeTime(date: Date): string {
  const diffMs = date.getTime() - Date.now();
  const abs = Math.abs(diffMs);
  const seconds = Math.round(abs / 1000);
  const minutes = Math.round(abs / 60000);
  const hours = Math.round(abs / 3600000);
  const days = Math.round(abs / 86400000);

  const future = diffMs >= 0;

  if (seconds < 60) return future ? `in ${seconds} seconds` : `${seconds} seconds ago`;
  if (minutes < 60) return future ? `in ${minutes} minutes` : `${minutes} minutes ago`;
  if (hours < 24) return future ? `in ${hours} hours` : `${hours} hours ago`;
  return future ? `in ${days} days` : `${days} days ago`;
}

export function JwtDecoderTool() {
  const [input, setInput] = useState(
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjQxMDI0NDQ4MDB9.4pcPyMD09olPSyXnrIAnLn5S0RiHqZ4nHVv5bFwKZWQ",
  );
  const [showFullSignature, setShowFullSignature] = useState(false);

  const { state, result, error, run, reset } = useToolState<JwtResult>();

  const isProcessing = state === "processing";
  const data = result;

  useEffect(() => {
    if (input.trim() === "") {
      reset();
      return;
    }
    if (input.length > 100000) {
      toast.warning("Large token — decoding may take a moment");
    }
    const timer = setTimeout(() => {
      run(() => decodeJwt(input));
    }, 200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  const handleCopy = async () => {
    if (!data) return;
    const combined = JSON.stringify({ header: data.header, payload: data.payload }, null, 2);
    const copied = await copyToClipboard(combined);
    if (copied) {
      toast.success("Copied to clipboard");
    } else {
      toast.error("Copy failed");
    }
  };

  const handleReset = () => {
    setInput("");
    setShowFullSignature(false);
    reset();
    toast.success("Cleared");
  };

  const handleTryExample = () =>
    setInput(
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjQxMDI0NDQ4MDB9.4pcPyMD09olPSyXnrIAnLn5S0RiHqZ4nHVv5bFwKZWQ",
    );

  const signatureDisplay =
    data && data.signature.length > 100 && !showFullSignature
      ? `${data.signature.slice(0, 100)}…`
      : (data?.signature ?? "");

  useToolShortcuts({ onCopy: data ? handleCopy : undefined, onReset: handleReset });

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors disabled:opacity-50";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="JWT" action={<TryExample onLoad={handleTryExample} />}>
        <div className="border-line bg-secondary/40 text-muted-foreground mb-3 rounded-md border p-3 text-xs leading-relaxed">
          <span className="text-foreground font-medium">Decode only. </span>
          This tool decodes header and payload but does NOT verify the signature. Never trust the
          contents of a JWT without verifying it on your server.
        </div>

        <TextareaInput
          value={input}
          onChange={setInput}
          placeholder="Paste a token here — it has 3 parts separated by dots…"
          hint="The token is read as you type. Its contents are not checked for trust."
          label="Token to read"
          id="jwt-input"
          mono
          minRows={5}
          disabled={isProcessing}
        />
      </InputPanel>

      <OutputPanel
        state={state}
        status="READY"
        emptyIcon="⬢"
        emptyTitle="Decoded JWT header and payload will appear here"
        emptyHint="Paste a token above. Decoding happens automatically"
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
          <div className="flex flex-col gap-4">
            {data.isExpired !== null || data.expiresAt || data.issuedAt || data.notBefore ? (
              <div>
                {data.isExpired === true ? (
                  <div className="border-destructive/30 bg-destructive/5 rounded-md border p-3">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="text-destructive h-4 w-4" />
                      <p className="text-destructive text-sm font-medium">This token is EXPIRED</p>
                    </div>
                    {data.expiresAt ? (
                      <p className="text-destructive/80 mt-1 text-xs">
                        Expired {relativeTime(data.expiresAt)}
                      </p>
                    ) : null}
                  </div>
                ) : data.isExpired === false ? (
                  <div className="border-line bg-card rounded-md border p-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <p className="text-foreground text-sm font-medium">Token is valid</p>
                    </div>
                    {data.expiresAt ? (
                      <p className="text-muted-foreground mt-1 text-xs">
                        Expires {relativeTime(data.expiresAt)} (at {formatAbsolute(data.expiresAt)})
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-xs">
                    No exp claim — this token doesn&apos;t specify an expiration.
                  </p>
                )}
              </div>
            ) : (
              <p className="text-muted-foreground text-xs">
                No exp claim — this token doesn&apos;t specify an expiration.
              </p>
            )}

            <div className="flex flex-col gap-2">
              <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
                Header
              </p>
              <pre className="border-line bg-card max-h-[400px] overflow-x-auto rounded-md border p-3 font-mono text-xs">
                {JSON.stringify(data.header, null, 2)}
              </pre>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
                Payload
              </p>
              <pre className="border-line bg-card max-h-[400px] overflow-x-auto rounded-md border p-3 font-mono text-xs">
                {JSON.stringify(data.payload, null, 2)}
              </pre>

              {data.issuedAt || data.expiresAt || data.notBefore ? (
                <div className="border-line overflow-hidden rounded-md border">
                  <table className="w-full text-xs">
                    <tbody>
                      {data.issuedAt ? (
                        <tr className="border-line border-b">
                          <td className="text-muted-foreground px-3 py-2 font-mono">iat</td>
                          <td className="px-3 py-2 font-mono">{formatAbsolute(data.issuedAt)}</td>
                        </tr>
                      ) : null}
                      {data.notBefore ? (
                        <tr className="border-line border-b">
                          <td className="text-muted-foreground px-3 py-2 font-mono">nbf</td>
                          <td className="px-3 py-2 font-mono">{formatAbsolute(data.notBefore)}</td>
                        </tr>
                      ) : null}
                      {data.expiresAt ? (
                        <tr>
                          <td className="text-muted-foreground px-3 py-2 font-mono">exp</td>
                          <td className="px-3 py-2 font-mono">{formatAbsolute(data.expiresAt)}</td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
                Signature
              </p>
              <pre className="border-line bg-card max-h-[200px] overflow-x-auto rounded-md border p-3 font-mono text-xs break-all">
                {signatureDisplay}
              </pre>
              {data.signature.length > 100 ? (
                <button
                  type="button"
                  onClick={() => setShowFullSignature((v) => !v)}
                  className="text-muted-foreground hover:text-foreground text-xs underline"
                >
                  {showFullSignature ? "Show less" : "Show full"}
                </button>
              ) : null}
              <p className="text-muted-foreground text-xs">
                Signature is shown for reference only — this tool does not verify it.
              </p>
            </div>
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
