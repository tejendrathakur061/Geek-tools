"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CopyIconButton } from "@/components/tools/shared/copy-icon-button";
import { Copy, Download } from "lucide-react";
import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { copyToClipboard } from "@/lib/utils/copy";
import { useToolShortcuts } from "@/lib/hooks/use-tool-shortcuts";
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

type StrengthFn = (typeof import("check-password-strength"))["passwordStrength"];

export function PasswordGeneratorTool() {
  const [strengthFn, setStrengthFn] = useState<StrengthFn | null>(null);

  useEffect(() => {
    let cancelled = false;
    void import("check-password-strength").then(({ passwordStrength }) => {
      if (!cancelled) setStrengthFn(() => passwordStrength);
    });
    return () => {
      cancelled = true;
    };
  }, []);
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
    if (copied) toast.success("Copied all passwords");
    else toast.error("Copy failed. Select the passwords and copy them yourself.");
  };

  const handleCopyOne = async (password: string) => {
    const copied = await copyToClipboard(password);
    if (copied) toast.success("Copied password");
    else toast.error("Copy failed. Select the password and copy it yourself.");
  };

  const handleDownload = () => {
    downloadText(passwords.join("\n"), "passwords.txt");
    toast.success("Downloaded as passwords.txt");
  };

  const handleReset = () => {
    setPasswords([]);
    toast.success("Cleared");
  };

  useToolShortcuts({
    onCopy: passwords.length ? handleCopy : undefined,
    onDownload: passwords.length ? handleDownload : undefined,
    onReset: handleReset,
    onPrimary: handleGenerate,
  });

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors disabled:opacity-50";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="OPTIONS" sublabel="CONFIG">
        <div className="border-line bg-secondary/40 text-muted-foreground mb-4 rounded-md border p-3 text-xs">
          Passwords are generated locally in your browser using cryptographically secure randomness.
          Never share your generated passwords over insecure channels. For maximum security, store
          them in a password manager.
        </div>

        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Length: {length}</span>
            <span className="text-muted-foreground text-xs">
              12 or more characters is safer. 16 is a good choice.
            </span>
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
                Very short. Use 12 or more characters for better safety.
              </span>
            ) : null}
          </label>

          <AdvancedOptions label="More options">
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
                Leave out look-alike characters (0, O, o, I, l, 1, |)
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium">How many passwords?</span>
                <span className="text-muted-foreground text-xs">Pick 1 to 10.</span>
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
                <p className="text-destructive text-xs">
                  Pick at least one kind of character and try again.
                </p>
              ) : null}
            </div>
          </AdvancedOptions>
        </div>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleGenerate}
          disabled={!hasCharset}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-50"
        >
          Generate password
        </button>
        <div className="flex-1" />
        <button
          type="button"
          onClick={handleReset}
          className="text-muted-foreground hover:text-foreground h-9 rounded-md px-3 text-sm transition-colors"
        >
          Reset
        </button>
      </div>

      <OutputPanel
        state={!hasCharset ? "error" : passwords.length > 0 ? "success" : "idle"}
        status="READY"
        emptyIcon="•"
        emptyTitle="Your new password will appear here"
        emptyHint="Click Generate password above to make one"
        errorMessage="Pick at least one kind of character, then try again."
        action={
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!passwords.length}
              className={ghostButton}
            >
              <Copy className="h-3 w-3" />
              Copy
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!passwords.length}
              className={ghostButton}
            >
              <Download className="h-3 w-3" />
              Download
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-2">
          {passwords.map((password, index) => {
            const strength = strengthFn ? strengthFn(password) : null;
            return (
              <div
                key={`${password}-${index}`}
                className="border-line bg-background flex items-center gap-3 rounded-md border p-3"
              >
                <code className="flex-1 font-mono text-sm break-all select-all">{password}</code>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`h-2 w-2 rounded-full ${strength ? strengthDot(strength.value) : "bg-secondary"}`}
                  />
                  <span
                    className={`text-xs ${strength ? strengthColor(strength.value) : "text-muted-foreground"}`}
                  >
                    {strength ? strength.value : "Checking…"}
                  </span>
                </div>
                <CopyIconButton
                  onClick={() => handleCopyOne(password)}
                  ariaLabel="Copy password"
                  className="text-muted-foreground hover:text-foreground shrink-0"
                  iconClassName="h-4 w-4"
                />
              </div>
            );
          })}
        </div>
      </OutputPanel>
    </div>
  );
}
