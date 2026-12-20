"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import {
  fieldHint,
  fieldLabel,
  ghostButton,
  primaryButton,
  secondaryButton,
  textArea,
  textInput,
} from "@/components/tools/shared/form-styles";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

const PREFIX = "GT1:";
const SALT_BYTES = 16;
const IV_BYTES = 12;
const ITERATIONS = 100_000;
const EXAMPLE_TEXT = "Meet me at the library at 5pm. Bring the blue notebook.";
const EXAMPLE_PASSWORD = "geektools-demo";

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(text: string): Uint8Array<ArrayBuffer> {
  const binary = atob(text);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveKey(password: string, salt: BufferSource, usage: KeyUsage[]) {
  const baseKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    usage,
  );
}

async function encryptText(text: string, password: string): Promise<string> {
  if (typeof crypto === "undefined" || !crypto.subtle) {
    throw new Error("This browser does not support the Web Crypto API.");
  }
  const salt = crypto.getRandomValues(new Uint8Array(new ArrayBuffer(SALT_BYTES)));
  const iv = crypto.getRandomValues(new Uint8Array(new ArrayBuffer(IV_BYTES)));
  const key = await deriveKey(password, salt, ["encrypt"]);
  const cipher = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      new TextEncoder().encode(text) as BufferSource,
    ),
  );
  const combined = new Uint8Array(new ArrayBuffer(SALT_BYTES + IV_BYTES + cipher.length));
  combined.set(salt, 0);
  combined.set(iv, SALT_BYTES);
  combined.set(cipher, SALT_BYTES + IV_BYTES);
  return PREFIX + bytesToBase64(combined);
}

async function decryptText(payload: string, password: string): Promise<string> {
  if (typeof crypto === "undefined" || !crypto.subtle) {
    throw new Error("This browser does not support the Web Crypto API.");
  }
  const trimmed = payload.trim();
  if (!trimmed.startsWith(PREFIX)) {
    throw new Error("That is not a GeekTools encrypted message. It must start with GT1:");
  }
  let combined: Uint8Array<ArrayBuffer>;
  try {
    combined = base64ToBytes(trimmed.slice(PREFIX.length).trim());
  } catch {
    throw new Error("The encrypted text is not valid Base64.");
  }
  if (combined.length <= SALT_BYTES + IV_BYTES) {
    throw new Error("The encrypted text is too short or incomplete.");
  }
  const salt = combined.slice(0, SALT_BYTES);
  const iv = combined.slice(SALT_BYTES, SALT_BYTES + IV_BYTES);
  const data = combined.slice(SALT_BYTES + IV_BYTES);
  const key = await deriveKey(password, salt, ["decrypt"]);
  try {
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
    return new TextDecoder().decode(plain);
  } catch {
    throw new Error("Wrong password, or the message was changed after encryption.");
  }
}

export function TextEncryptionTool() {
  const [mode, setMode] = useState<"encrypt" | "decrypt">("encrypt");
  const [text, setText] = useState(EXAMPLE_TEXT);
  const [password, setPassword] = useState(EXAMPLE_PASSWORD);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleRun = async () => {
    if (!text.trim()) {
      setError("Enter some text first.");
      setOutput("");
      return;
    }
    if (!password) {
      setError("Enter a password to lock or unlock the message.");
      setOutput("");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const value =
        mode === "encrypt" ? await encryptText(text, password) : await decryptText(text, password);
      setOutput(value);
      toast.success(mode === "encrypt" ? "Text encrypted" : "Text decrypted");
    } catch (thrown) {
      setOutput("");
      setError(thrown instanceof Error ? thrown.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    const copied = await copyToClipboard(output);
    if (copied) toast.success("Copied to clipboard");
    else toast.error("Copy failed. Select the text and copy it yourself.");
  };

  const handleDownload = () => {
    if (!output) return;
    downloadText(output, mode === "encrypt" ? "encrypted.txt" : "decrypted.txt", "text/plain");
    toast.success("Downloaded");
  };

  const handleReset = () => {
    setText("");
    setPassword("");
    setOutput("");
    setError(null);
    toast.success("Cleared");
  };

  const handleExample = () => {
    setMode("encrypt");
    setText(EXAMPLE_TEXT);
    setPassword(EXAMPLE_PASSWORD);
    setOutput("");
    setError(null);
  };

  const state = busy ? "processing" : error ? "error" : output ? "success" : "idle";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel={mode === "encrypt" ? "PLAIN TEXT" : "ENCRYPTED TEXT"}
        action={<TryExample onLoad={handleExample} />}
      >
        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setMode("encrypt");
              setOutput("");
              setError(null);
            }}
            className={mode === "encrypt" ? primaryButton : secondaryButton}
          >
            Encrypt
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("decrypt");
              setOutput("");
              setError(null);
            }}
            className={mode === "decrypt" ? primaryButton : secondaryButton}
          >
            Decrypt
          </button>
        </div>

        <label className={fieldLabel}>
          {mode === "encrypt" ? "Message to encrypt" : "Encrypted message"}
          <span className={fieldHint}>
            {mode === "encrypt"
              ? "Your message is locked with AES-256-GCM using your password."
              : "Paste a message that starts with GT1: and enter the same password."}
          </span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={6}
            spellCheck={false}
            placeholder={
              mode === "encrypt"
                ? "Type the secret message here…"
                : "Paste text starting with GT1: here…"
            }
            className={`mt-1 ${textArea}`}
          />
        </label>

        <label className={`mt-4 ${fieldLabel}`}>
          Password
          <span className={fieldHint}>Use the same password to encrypt and decrypt.</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="off"
            placeholder="Enter a password"
            className={`mt-1 ${textInput}`}
          />
        </label>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={handleRun} disabled={busy} className={primaryButton}>
          {busy ? "Working…" : mode === "encrypt" ? "Encrypt text" : "Decrypt text"}
        </button>
        <div className="flex-1" />
        <button type="button" onClick={handleReset} className={secondaryButton}>
          Reset
        </button>
      </div>

      <OutputPanel
        state={state}
        status="READY"
        emptyIcon="🔐"
        emptyTitle="Your result will appear here"
        emptyHint="Enter text and a password, then choose Encrypt or Decrypt"
        processingLabel="Securing with AES-256…"
        errorMessage={error ?? "Something went wrong."}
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
        <p className={textArea} style={{ whiteSpace: "pre-wrap" }}>
          {output}
        </p>
      </OutputPanel>
    </div>
  );
}
