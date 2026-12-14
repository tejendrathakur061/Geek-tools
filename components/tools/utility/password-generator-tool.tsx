"use client";

import { useState } from "react";
import { passwordStrength } from "check-password-strength";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { ActionBar } from "@/components/tools/shared/action-bar";
import { ErrorPanel } from "@/components/tools/shared/error-panel";
import { OutputEmpty } from "@/components/tools/shared/output-empty";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()_+-=[]{}|;:,.<>?";
const AMBIGUOUS = "0OoIl1|`'\"";

function secureRandomInt(max: number): number {
  if (max <= 0) return 0;
  const limit = Math.floor(0xffffffff / max) * max;
  const buffer = new Uint32Array(1);
  let value = 0;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return value % max;
}

function buildCharset(
  useLowercase: boolean,
  useUppercase: boolean,
  useNumbers: boolean,
  useSymbols: boolean,
  excludeAmbiguous: boolean,
): string {
  let charset = "";
  if (useLowercase) charset += LOWERCASE;
  if (useUppercase) charset += UPPERCASE;
  if (useNumbers) charset += NUMBERS;
  if (useSymbols) charset += SYMBOLS;

  if (excludeAmbiguous) {
    charset = charset
      .split("")
      .filter((char) => !AMBIGUOUS.includes(char))
      .join("");
  }

  return charset;
}

function generatePassword(charset: string, length: number): string {
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += charset[secureRandomInt(charset.length)];
  }
  return out;
}

function strengthColor(value: string): string {
  if (value === "Too weak" || value === "Weak") return "text-destructive";
  if (value === "Medium") return "text-amber-600 dark:text-amber-400";
  return "text-emerald-600 dark:text-emerald-400";
}

function strengthDot(value: string): string {
  if (value === "Too weak" || value === "Weak") return "bg-destructive";
  if (value === "Medium") return "bg-amber-500";
  return "bg-emerald-500";
}

export function PasswordGeneratorTool() {
  const [length, setLength] = useState(16);
  const [useLowercase, setUseLowercase] = useState(true);
  const [useUppercase, setUseUppercase] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [count, setCount] = useState(1);
  const [passwords, setPasswords] = useState<string[]>([]);

  const charset = buildCharset(
    useLowercase,
    useUppercase,
    useNumbers,
    useSymbols,
    excludeAmbiguous,
  );

  const hasCharset = charset.length > 0;

  const handleGenerate = () => {
    if (!hasCharset) return;
    const generated: string[] = [];
    for (let i = 0; i < count; i += 1) {
      generated.push(generatePassword(charset, length));
    }
    setPasswords(generated);
  };

  const handleCopy = async () => {
    const text = passwords.join("\n");
    const copied = await copyToClipboard(text);
    if (copied) toast.success("Copied");
    else toast.error("Copy failed");
  };

  const handleCopyOne = async (password: string) => {
    const copied = await copyToClipboard(password);
    if (copied) toast.success("Copied");
    else toast.error("Copy failed");
  };

  const handleDownload = () => {
    downloadText(passwords.join("\n"), "passwords.txt");
    toast.success("Downloaded");
  };

  const handleReset = () => {
    setPasswords([]);
    toast.success("Reset");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="border-line bg-secondary/40 text-muted-foreground rounded-md border p-3 text-xs">
        Passwords are generated locally in your browser using cryptographically secure randomness.
        Never share your generated passwords over insecure channels. For maximum security, store
        them in a password manager.
      </div>

      <div className="border-line bg-card flex flex-col gap-4 rounded-md border p-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">Length: {length}</span>
          <input
            type="range"
            min={4}
            max={128}
            step={1}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full"
          />
          {length < 8 ? (
            <span className="text-destructive text-xs">
              Very short — consider 12+ for better security
            </span>
          ) : null}
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={useLowercase}
              onChange={(e) => setUseLowercase(e.target.checked)}
              className="border-line bg-card accent-primary h-4 w-4 rounded border"
            />
            Lowercase (a-z)
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={useUppercase}
              onChange={(e) => setUseUppercase(e.target.checked)}
              className="border-line bg-card accent-primary h-4 w-4 rounded border"
            />
            Uppercase (A-Z)
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={useNumbers}
              onChange={(e) => setUseNumbers(e.target.checked)}
              className="border-line bg-card accent-primary h-4 w-4 rounded border"
            />
            Numbers (0-9)
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={useSymbols}
              onChange={(e) => setUseSymbols(e.target.checked)}
              className="border-line bg-card accent-primary h-4 w-4 rounded border"
            />
            Symbols (!@#$%^&amp;*)
          </label>
        </div>

        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={excludeAmbiguous}
            onChange={(e) => setExcludeAmbiguous(e.target.checked)}
            className="border-line bg-card accent-primary h-4 w-4 rounded border"
          />
          Exclude ambiguous characters (0, O, o, I, l, 1, |)
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">How many passwords?</span>
          <input
            type="number"
            value={count}
            min={1}
            max={10}
            onChange={(e) => setCount(Number(e.target.value))}
            className="border-line bg-card text-foreground focus:border-line-strong h-9 rounded-md border px-3 text-sm outline-none"
          />
        </label>

        {!hasCharset ? (
          <p className="text-destructive text-xs">Select at least one character set.</p>
        ) : null}
      </div>

      <ActionBar
        onCopy={passwords.length ? handleCopy : undefined}
        onDownload={passwords.length ? handleDownload : undefined}
        onReset={handleReset}
        copyDisabled={!passwords.length}
        downloadDisabled={!passwords.length}
      >
        <button
          type="button"
          onClick={handleGenerate}
          disabled={!hasCharset}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-8 rounded-md px-3 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          Generate
        </button>
      </ActionBar>

      <div>
        <p className="text-muted-foreground mb-2 font-mono text-[11px] tracking-[0.14em] uppercase">
          Output
        </p>
        {!hasCharset ? (
          <ErrorPanel message="Select at least one character set." />
        ) : passwords.length > 0 ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => {
                  copyToClipboard(passwords.join("\n")).then((copied) => {
                    if (copied) toast.success("Copied all");
                    else toast.error("Copy failed");
                  });
                }}
                className="text-muted-foreground hover:text-foreground text-xs"
              >
                Copy all
              </button>
            </div>

            {passwords.map((password, index) => {
              const strength = passwordStrength(password);
              return (
                <div
                  key={`${password}-${index}`}
                  className="border-line bg-card flex items-center gap-3 rounded-md border p-3"
                >
                  <code className="flex-1 font-mono text-sm break-all select-all">{password}</code>
                  <div className="flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${strengthDot(strength.value)}`} />
                    <span className={`text-xs ${strengthColor(strength.value)}`}>
                      {strength.value}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyOne(password)}
                    className="text-muted-foreground hover:text-foreground shrink-0"
                    aria-label="Copy password"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <OutputEmpty
            message="Passwords will appear here."
            hint="Configure options and click Generate."
          />
        )}
      </div>
    </div>
  );
}
