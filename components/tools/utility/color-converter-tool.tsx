"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CopyIconButton } from "@/components/tools/shared/copy-icon-button";
import { Copy } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";
import {
  autoDetectColor,
  formatHsl,
  formatRgb,
  hslToRgb,
  rgbToHex,
  rgbToHsl,
} from "@/lib/utils/color";

export function ColorConverterTool() {
  const [input, setInput] = useState("#d97706");

  const analysis = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) return null;
    const detected = autoDetectColor(trimmed);
    if (!detected) return { error: true as const };

    let rgb;
    if (detected.type === "hex")
      rgb = detected.value as { r: number; g: number; b: number; a: number };
    else if (detected.type === "rgb")
      rgb = detected.value as { r: number; g: number; b: number; a: number };
    else {
      const hsl = detected.value as { h: number; s: number; l: number; a: number };
      rgb = hslToRgb(hsl);
    }

    const hsl = rgbToHsl(rgb);
    return {
      error: false as const,
      rgb,
      hsl,
      hex: rgbToHex(rgb, false),
      hexAlpha: rgbToHex(rgb, true),
      rgbString: formatRgb(rgb),
      hslString: formatHsl(hsl),
    };
  }, [input]);

  const handleCopy = async (value: string, label: string) => {
    const copied = await copyToClipboard(value);
    if (copied) toast.success(`Copied ${label} code`);
    else toast.error("Copy failed. Select the code and copy it yourself.");
  };

  const handleReset = () => {
    setInput("");
    toast.success("Cleared");
  };

  const handleDefaultCopy = async () => {
    if (analysis && !analysis.error) {
      await handleCopy(analysis.hex, "HEX");
    }
  };

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="COLOR"
        action={<TryExample onLoad={() => setInput("#d97706")} />}
      >
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium" htmlFor="color-input">
            Color code
          </label>
          <input
            id="color-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste a color, like #d97706"
            spellCheck={false}
            className="border-line bg-background text-foreground focus:border-line-strong h-12 w-full rounded-md border px-3 font-mono text-sm outline-none"
          />
          <p className="text-muted-foreground text-xs">
            Paste a HEX, RGB, or HSL color. The format is detected for you.
          </p>
        </div>
      </InputPanel>

      <OutputPanel
        state={
          input.trim() === "" ? "idle" : analysis?.error ? "error" : analysis ? "success" : "idle"
        }
        status="READY"
        emptyIcon="●"
        emptyTitle="Color codes will appear here"
        emptyHint="Paste a color above to see all its codes"
        errorMessage="That isn't a valid color. Try #d97706, rgb(217, 119, 6), or hsl(32, 95%, 44%)."
        action={
          <div className="flex items-center gap-1">
            <button type="button" onClick={handleDefaultCopy} className={ghostButton}>
              <Copy className="h-3 w-3" />
              Copy
            </button>
            <button type="button" onClick={handleReset} className={ghostButton}>
              Reset
            </button>
          </div>
        }
      >
        {analysis && !analysis.error ? (
          <div className="flex flex-col gap-4">
            <div
              className="border-line relative h-24 overflow-hidden rounded-md border"
              style={{
                backgroundImage:
                  "repeating-conic-gradient(#e5e7eb 0% 25%, #ffffff 0% 50%) 50% / 16px 16px",
              }}
            >
              <div
                className="absolute inset-0"
                style={{
                  backgroundColor: `rgba(${analysis.rgb.r}, ${analysis.rgb.g}, ${analysis.rgb.b}, ${analysis.rgb.a})`,
                }}
              />
            </div>
            <p className="text-muted-foreground text-center font-mono text-xs">
              {analysis.rgb.r}, {analysis.rgb.g}, {analysis.rgb.b}
            </p>

            <div className="grid gap-3 md:grid-cols-3">
              <div className="border-line bg-card rounded-md border p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
                    Hex
                  </span>
                  <CopyIconButton
                    onClick={() => handleCopy(analysis.hex, "HEX")}
                    ariaLabel="Copy HEX"
                    className="text-muted-foreground hover:text-foreground"
                    iconClassName="h-4 w-4"
                  />
                </div>
                <p className="font-mono text-sm break-all">{analysis.hex}</p>
                {analysis.rgb.a !== 1 ? (
                  <p className="text-muted-foreground mt-1 font-mono text-xs break-all">
                    {analysis.hexAlpha}
                  </p>
                ) : null}
              </div>

              <div className="border-line bg-card rounded-md border p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
                    RGB
                  </span>
                  <CopyIconButton
                    onClick={() => handleCopy(analysis.rgbString, "RGB")}
                    ariaLabel="Copy RGB"
                    className="text-muted-foreground hover:text-foreground"
                    iconClassName="h-4 w-4"
                  />
                </div>
                <p className="font-mono text-sm break-all">{analysis.rgbString}</p>
              </div>

              <div className="border-line bg-card rounded-md border p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
                    HSL
                  </span>
                  <CopyIconButton
                    onClick={() => handleCopy(analysis.hslString, "HSL")}
                    ariaLabel="Copy HSL"
                    className="text-muted-foreground hover:text-foreground"
                    iconClassName="h-4 w-4"
                  />
                </div>
                <p className="font-mono text-sm break-all">{analysis.hslString}</p>
              </div>
            </div>

            {analysis.rgb.a !== 1 ? (
              <p className="text-muted-foreground text-xs">
                Alpha: {analysis.rgb.a.toFixed(2)} ({Math.round(analysis.rgb.a * 100)}%)
              </p>
            ) : null}
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
