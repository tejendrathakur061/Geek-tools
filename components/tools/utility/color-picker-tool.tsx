"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CopyIconButton } from "@/components/tools/shared/copy-icon-button";
import { Copy } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { copyToClipboard } from "@/lib/utils/copy";
import { rgbToHsl, formatHsl, formatRgb } from "@/lib/utils/color";

export function ColorPickerTool() {
  const [hex, setHex] = useState("#d97706");

  const rgb = useMemo(() => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return { r, g, b, a: 1 };
  }, [hex]);

  const hsl = useMemo(() => rgbToHsl(rgb), [rgb]);
  const rgbString = formatRgb(rgb);
  const hslString = formatHsl(hsl);

  const copy = async (value: string, label: string) => {
    const copied = await copyToClipboard(value);
    if (copied) toast.success(`Copied ${label} code`);
    else toast.error("Copy failed. Select the code and copy it yourself.");
  };

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="COLOR">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium">Pick a color</p>
          <p className="text-muted-foreground text-xs">
            Choose a color to see its codes. Copy any code with one click.
          </p>
          <div className="mt-2 flex items-center gap-4">
            <input
              type="color"
              value={hex}
              onChange={(e) => setHex(e.target.value)}
              className="border-line h-16 w-16 cursor-pointer rounded-md border bg-transparent p-1"
              aria-label="Pick a color"
            />
            <div className="flex flex-col gap-1">
              <p className="font-mono text-lg font-medium">{hex.toUpperCase()}</p>
              <p className="text-muted-foreground text-xs">{rgbString}</p>
            </div>
          </div>
        </div>
      </InputPanel>

      <OutputPanel
        state="success"
        status="READY"
        emptyIcon="●"
        emptyTitle="Color codes will appear here"
        emptyHint="Pick a color above"
        action={
          <button
            type="button"
            onClick={() => copy(hex.toUpperCase(), "HEX")}
            className="text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors"
          >
            <Copy className="h-3 w-3" />
            Copy
          </button>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="border-line h-24 rounded-md border" style={{ backgroundColor: hex }} />

          <div className="grid gap-3 md:grid-cols-3">
            <div className="border-line bg-background rounded-md border p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
                  Hex
                </span>
                <CopyIconButton
                  onClick={() => copy(hex.toUpperCase(), "HEX")}
                  ariaLabel="Copy HEX"
                  className="text-muted-foreground hover:text-foreground"
                  iconClassName="h-4 w-4"
                />
              </div>
              <p className="font-mono text-sm">{hex.toUpperCase()}</p>
            </div>
            <div className="border-line bg-background rounded-md border p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
                  RGB
                </span>
                <CopyIconButton
                  onClick={() => copy(rgbString, "RGB")}
                  ariaLabel="Copy RGB"
                  className="text-muted-foreground hover:text-foreground"
                  iconClassName="h-4 w-4"
                />
              </div>
              <p className="font-mono text-sm">{rgbString}</p>
            </div>
            <div className="border-line bg-background rounded-md border p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
                  HSL
                </span>
                <CopyIconButton
                  onClick={() => copy(hslString, "HSL")}
                  ariaLabel="Copy HSL"
                  className="text-muted-foreground hover:text-foreground"
                  iconClassName="h-4 w-4"
                />
              </div>
              <p className="font-mono text-sm">{hslString}</p>
            </div>
          </div>
        </div>
      </OutputPanel>
    </div>
  );
}
