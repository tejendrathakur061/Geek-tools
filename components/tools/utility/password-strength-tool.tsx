"use client";

import { Copy, Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";

const STRENGTH_OPTIONS = [
  { id: 0, value: "Too weak", minDiversity: 0, minLength: 0 },
  { id: 1, value: "Weak", minDiversity: 2, minLength: 6 },
  { id: 2, value: "Medium", minDiversity: 3, minLength: 8 },
  { id: 3, value: "Strong", minDiversity: 4, minLength: 10 },
];

function estimateEntropy(password: string): { bits: number; charsetSize: number } {
  let charsetSize = 0;
  if (/[a-z]/.test(password)) charsetSize += 26;
  if (/[A-Z]/.test(password)) charsetSize += 26;
  if (/[0-9]/.test(password)) charsetSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) charsetSize += 33;
  const bits = password.length > 0 ? password.length * Math.log2(charsetSize || 1) : 0;
  return { bits: Math.round(bits), charsetSize };
}

function crackTime(bits: number): string {
  const guesses = Math.pow(2, bits);
  const seconds = guesses / 1e12;
  if (seconds < 1) return "Less than a second";
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  const years = seconds / 31536000;
  if (years < 1000) return `${Math.round(years)} years`;
  if (years < 1e6) return `${Math.round(years / 1000)} thousand years`;
  if (years < 1e9) return `${Math.round(years / 1e6)} million years`;
  return "Trillions of years";
}

function strengthColor(value: string): string {
  if (value === "Too weak" || value === "Weak") return "text-destructive";
  if (value === "Medium") return "text-amber-600 dark:text-amber-500";
  return "text-emerald-600 dark:text-emerald-500";
}

function strengthBarColor(value: string): string {
  if (value === "Too weak" || value === "Weak") return "bg-destructive";
  if (value === "Medium") return "bg-amber-500";
  return "bg-emerald-500";
}

export function PasswordStrengthTool() {
  const [password, setPassword] = useState("Str0ng!Passw0rd#2024");
  const [showPassword, setShowPassword] = useState(false);

  const [analysis, setAnalysis] = useState<{
    strength: { id: number; value: string; contains: string[] };
    entropy: { bits: number; charsetSize: number };
    feedback: string[];
  } | null>(null);

  useEffect(() => {
    if (!password) {
      setAnalysis(null);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      const { passwordStrength } = await import("check-password-strength");
      const strength = passwordStrength(
        password,
        STRENGTH_OPTIONS as Parameters<typeof passwordStrength>[1],
      ) as { id: number; value: string; contains: string[] };
      const entropy = estimateEntropy(password);

      const feedback: string[] = [];
      if (password.length < 8) feedback.push("Add more characters — 12+ is a good minimum.");
      if (!/[A-Z]/.test(password)) feedback.push("Add uppercase letters.");
      if (!/[a-z]/.test(password)) feedback.push("Add lowercase letters.");
      if (!/[0-9]/.test(password)) feedback.push("Add numbers.");
      if (!/[^a-zA-Z0-9]/.test(password)) feedback.push("Add symbols.");
      if (/password/i.test(password)) feedback.push("Avoid common words like 'password'.");
      if (/123|abc/i.test(password)) feedback.push("Avoid sequential patterns.");
      if (/(.)\1{2,}/.test(password)) feedback.push("Avoid repeated characters.");
      if (/(19|20)\d{2}/.test(password))
        feedback.push("Avoid including years — they're easy to guess.");
      if (password.length > 20 && strength.id === 3) {
        feedback.push("Excellent. Consider this strong.");
      }

      if (!cancelled) setAnalysis({ strength, entropy, feedback });
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [password]);

  const handleCopy = async () => {
    const copied = await copyToClipboard(password);
    if (copied) toast.success("Copied password");
    else toast.error("Copy failed. Select the password and copy it yourself.");
  };

  const handleReset = () => {
    setPassword("");
    setShowPassword(false);
    toast.success("Cleared");
  };

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="PASSWORD"
        action={<TryExample onLoad={() => setPassword("MyP@ssw0rd!2024")} />}
      >
        <div className="border-line bg-secondary/40 text-muted-foreground mb-4 rounded-md border p-3 text-xs">
          Passwords are analyzed locally. Nothing is transmitted, stored, or logged. Close this page
          to clear everything.
        </div>

        <div className="relative">
          <label
            htmlFor="password-strength-input"
            className="text-muted-foreground mb-2 block text-xs font-medium"
          >
            Password to check
          </label>
          <p className="text-muted-foreground mb-2 text-xs">
            Type a password to see how strong it is. Nothing is sent anywhere.
          </p>
          <input
            id="password-strength-input"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Type or paste a password…"
            autoComplete="off"
            spellCheck={false}
            className="border-line bg-background text-foreground focus:border-line-strong h-10 w-full rounded-md border px-3 pr-10 font-mono text-sm outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="text-muted-foreground hover:text-foreground absolute top-[34px] right-2 -translate-y-1/2"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </InputPanel>

      <OutputPanel
        state={analysis ? "success" : "idle"}
        status="READY"
        emptyIcon="!"
        emptyTitle="Password strength will appear here"
        emptyHint="Type a password above to check it"
        action={
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleCopy}
              className="text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors"
            >
              <Copy className="h-3 w-3" />
              Copy
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors"
            >
              Reset
            </button>
          </div>
        }
      >
        {analysis ? (
          <div className="flex flex-col gap-4">
            <div>
              <p className={`text-2xl font-semibold ${strengthColor(analysis.strength.value)}`}>
                {analysis.strength.value}
              </p>
              <div className="mt-2 flex gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`h-2 flex-1 rounded-full ${
                      i <= analysis.strength.id
                        ? strengthBarColor(analysis.strength.value)
                        : "bg-secondary"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="border-line bg-line grid grid-cols-2 gap-px overflow-hidden rounded-md border md:grid-cols-3">
              {[
                { value: String(password.length), label: "Length" },
                { value: String(analysis.strength.contains.length), label: "Character types" },
                { value: `~${analysis.entropy.bits} bits`, label: "Randomness" },
                { value: String(analysis.entropy.charsetSize), label: "Character set size" },
                { value: crackTime(analysis.entropy.bits), label: "Time to guess" },
                { value: `${analysis.strength.id} / 3`, label: "Score" },
              ].map((cell) => (
                <div key={cell.label} className="bg-card flex flex-col gap-1 p-4">
                  <span className="font-mono text-lg font-semibold tabular-nums">{cell.value}</span>
                  <span className="text-muted-foreground font-mono text-[10px] tracking-[0.12em] uppercase">
                    {cell.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="text-muted-foreground text-xs">
              Character sets present:{" "}
              {[
                { label: "Uppercase", ok: /[A-Z]/.test(password) },
                { label: "Lowercase", ok: /[a-z]/.test(password) },
                { label: "Numbers", ok: /[0-9]/.test(password) },
                { label: "Symbols", ok: /[^a-zA-Z0-9]/.test(password) },
              ].map((item, index) => (
                <span key={item.label}>
                  {index > 0 ? " · " : ""}
                  <span className={item.ok ? "text-emerald-600 dark:text-emerald-500" : ""}>
                    {item.label} {item.ok ? "✓" : "✗"}
                  </span>
                </span>
              ))}
            </div>

            {analysis.feedback.length > 0 ? (
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium">How to make it stronger</p>
                <ul className="flex flex-col gap-1.5 text-sm">
                  {analysis.feedback.map((item, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-muted-foreground">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
