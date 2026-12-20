"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import {
  cardBox,
  fieldHint,
  fieldLabel,
  ghostButton,
  secondaryButton,
  textInput,
} from "@/components/tools/shared/form-styles";
import { copyToClipboard } from "@/lib/utils/copy";

const DEFAULT_FG = "#0f172a";
const DEFAULT_BG = "#ffffff";
const EXAMPLE_FG = "#4f46e5";
const EXAMPLE_BG = "#ffffff";

type Rgb = { r: number; g: number; b: number };

function hexToRgb(hex: string): Rgb | null {
  const cleaned = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return {
      r: parseInt(cleaned[0] + cleaned[0], 16),
      g: parseInt(cleaned[1] + cleaned[1], 16),
      b: parseInt(cleaned[2] + cleaned[2], 16),
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return {
      r: parseInt(cleaned.slice(0, 2), 16),
      g: parseInt(cleaned.slice(2, 4), 16),
      b: parseInt(cleaned.slice(4, 6), 16),
    };
  }
  return null;
}

function channelLuminance(value: number): number {
  const s = value / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(rgb: Rgb): number {
  return (
    0.2126 * channelLuminance(rgb.r) +
    0.7152 * channelLuminance(rgb.g) +
    0.0722 * channelLuminance(rgb.b)
  );
}

function contrastRatio(a: Rgb, b: Rgb): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function normalizeHex(value: string): string {
  const cleaned = value.trim();
  if (!cleaned.startsWith("#")) return `#${cleaned}`;
  return cleaned;
}

export function ColorContrastCheckerTool() {
  const [fg, setFg] = useState(DEFAULT_FG);
  const [bg, setBg] = useState(DEFAULT_BG);

  const result = useMemo(() => {
    const fgRgb = hexToRgb(fg);
    const bgRgb = hexToRgb(bg);
    if (!fgRgb || !bgRgb) {
      return {
        error: "Use a valid HEX color, like #0f172a or #fff.",
        ratio: null as number | null,
        fgRgb,
        bgRgb,
      };
    }
    return { error: null, ratio: contrastRatio(fgRgb, bgRgb), fgRgb, bgRgb };
  }, [fg, bg]);

  const ratio = result.ratio;
  const checks = ratio
    ? [
        { label: "Normal text · AA", pass: ratio >= 4.5, target: "4.5:1" },
        { label: "Normal text · AAA", pass: ratio >= 7, target: "7:1" },
        { label: "Large text · AA", pass: ratio >= 3, target: "3:1" },
        { label: "Large text · AAA", pass: ratio >= 4.5, target: "4.5:1" },
      ]
    : [];

  const handleCopy = async () => {
    if (!ratio) return;
    const text = `Foreground ${normalizeHex(fg)} on background ${normalizeHex(bg)}\nContrast ratio: ${ratio.toFixed(2)}:1`;
    const copied = await copyToClipboard(text);
    if (copied) toast.success("Copied contrast result");
    else toast.error("Copy failed. Select the text and copy it yourself.");
  };

  const handleReset = () => {
    setFg(DEFAULT_FG);
    setBg(DEFAULT_BG);
    toast.success("Reset colors");
  };

  const handleExample = () => {
    setFg(EXAMPLE_FG);
    setBg(EXAMPLE_BG);
  };

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="COLORS" action={<TryExample onLoad={handleExample} />}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className={fieldLabel}>
            Text color (foreground)
            <span className={fieldHint}>Pick a color or type a HEX code.</span>
            <div className="mt-1 flex items-center gap-2">
              <input
                type="color"
                value={hexToRgb(fg) ? normalizeHex(fg) : "#000000"}
                onChange={(e) => setFg(e.target.value)}
                aria-label="Foreground color picker"
                className="h-11 w-14 cursor-pointer rounded-xl border border-[#eef0f6] bg-white p-1 dark:border-[#1e293b] dark:bg-[#0b0f19]"
              />
              <input
                value={fg}
                onChange={(e) => setFg(e.target.value)}
                placeholder="#0f172a"
                spellCheck={false}
                className={`font-mono ${textInput}`}
              />
            </div>
          </label>

          <label className={fieldLabel}>
            Background color
            <span className={fieldHint}>Pick a color or type a HEX code.</span>
            <div className="mt-1 flex items-center gap-2">
              <input
                type="color"
                value={hexToRgb(bg) ? normalizeHex(bg) : "#ffffff"}
                onChange={(e) => setBg(e.target.value)}
                aria-label="Background color picker"
                className="h-11 w-14 cursor-pointer rounded-xl border border-[#eef0f6] bg-white p-1 dark:border-[#1e293b] dark:bg-[#0b0f19]"
              />
              <input
                value={bg}
                onChange={(e) => setBg(e.target.value)}
                placeholder="#ffffff"
                spellCheck={false}
                className={`font-mono ${textInput}`}
              />
            </div>
          </label>
        </div>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={handleReset} className={secondaryButton}>
          Reset
        </button>
      </div>

      <OutputPanel
        state={result.error ? "error" : "success"}
        status={ratio ? `${ratio.toFixed(2)}:1` : "READY"}
        emptyIcon="◐"
        emptyTitle="Contrast result will appear here"
        emptyHint="Pick a text color and a background color"
        errorMessage={result.error ?? "Invalid color."}
        action={
          <button type="button" onClick={handleCopy} className={ghostButton}>
            <Copy className="h-3 w-3" />
            Copy result
          </button>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_1.4fr]">
          <div className={cardBox}>
            <p className="text-[11px] font-medium tracking-wide text-[#64748b] uppercase dark:text-[#94a3b8]">
              Contrast ratio
            </p>
            <p className="mt-1 text-3xl font-extrabold text-[#4f46e5] dark:text-[#818cf8]">
              {ratio ? `${ratio.toFixed(2)}:1` : "—"}
            </p>
            <div className="mt-3 flex flex-col gap-2">
              {checks.map((check) => (
                <div key={check.label} className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#0f172a] dark:text-[#f8fafc]">{check.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-semibold ${
                      check.pass
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                        : "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                    }`}
                    title={`Needs ${check.target}`}
                  >
                    {check.pass ? "Pass" : "Fail"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            className="flex flex-col justify-center gap-2 rounded-xl border border-[#eef0f6] p-5 dark:border-[#1e293b]"
            style={{
              backgroundColor: result.bgRgb ? normalizeHex(bg) : undefined,
              color: result.fgRgb ? normalizeHex(fg) : undefined,
            }}
          >
            <p className="text-base">This is normal body text. It should be easy to read.</p>
            <p className="text-2xl font-bold">Large heading sample</p>
            <p className="text-xs opacity-80">
              WCAG AA needs 4.5:1 for normal text and 3:1 for large text (18pt+ or 14pt bold).
            </p>
          </div>
        </div>
      </OutputPanel>
    </div>
  );
}
