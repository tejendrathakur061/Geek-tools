"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

export function RandomNumberGeneratorTool() {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [count, setCount] = useState(10);
  const [unique, setUnique] = useState(false);
  const [decimals, setDecimals] = useState(0);
  const [numbers, setNumbers] = useState<number[]>([]);

  const handleGenerate = () => {
    if (min > max) {
      toast.error(
        "The smallest number must be less than the largest. Change the numbers and try again.",
      );
      return;
    }
    const range = max - min;
    const maxUnique = decimals === 0 ? Math.floor(range) + 1 : Infinity;
    if (unique && count > maxUnique) {
      toast.error(
        "Not enough different numbers in that range. Widen the range or turn off unique values.",
      );
      return;
    }

    const generated: number[] = [];
    const seen = new Set<string>();
    let attempts = 0;
    while (generated.length < count && attempts < count * 100) {
      attempts += 1;
      const value = min + Math.random() * range;
      const rounded = Number(value.toFixed(decimals));
      const key = String(rounded);
      if (unique && seen.has(key)) continue;
      seen.add(key);
      generated.push(rounded);
    }
    setNumbers(generated);
  };

  const handleCopy = async () => {
    const copied = await copyToClipboard(numbers.join("\n"));
    if (copied) toast.success("Copied numbers to clipboard");
    else toast.error("Copy failed. Select the numbers and copy them yourself.");
  };

  const handleDownload = () => {
    downloadText(numbers.join("\n"), "random-numbers.txt");
    toast.success("Downloaded as random-numbers.txt");
  };

  const handleReset = () => {
    setNumbers([]);
    toast.success("Cleared");
  };

  const inputClass =
    "border-line bg-card text-foreground focus:border-line-strong h-9 w-full rounded-md border px-3 text-sm outline-none";

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors disabled:opacity-50";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="OPTIONS" sublabel="CONFIG">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className="flex flex-col gap-1 text-xs font-medium">
            Smallest number
            <input
              type="number"
              value={min}
              onChange={(e) => setMin(Number(e.target.value))}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium">
            Largest number
            <input
              type="number"
              value={max}
              onChange={(e) => setMax(Number(e.target.value))}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium">
            How many numbers?
            <input
              type="number"
              min={1}
              max={1000}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className={inputClass}
            />
          </label>
        </div>

        <div className="mt-3">
          <AdvancedOptions label="More options">
            <div className="flex flex-col gap-3">
              <label className="flex flex-col gap-1 text-xs font-medium">
                Decimal places
                <span className="text-muted-foreground font-normal">0 gives whole numbers.</span>
                <input
                  type="number"
                  min={0}
                  max={6}
                  value={decimals}
                  onChange={(e) => setDecimals(Number(e.target.value))}
                  className={inputClass}
                />
              </label>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={unique}
                  onChange={(e) => setUnique(e.target.checked)}
                  className="border-line bg-card accent-primary h-4 w-4 rounded border"
                />
                No repeated numbers
              </label>
            </div>
          </AdvancedOptions>
        </div>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleGenerate}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors"
        >
          Generate numbers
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
        state={numbers.length > 0 ? "success" : "idle"}
        status="READY"
        emptyIcon="#"
        emptyTitle="Your random numbers will appear here"
        emptyHint="Set a range above, then click Generate numbers"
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
        <textarea
          readOnly
          value={numbers.join("\n")}
          aria-label="Generated numbers"
          rows={Math.min(numbers.length, 12)}
          className="border-line bg-background text-foreground w-full resize-y rounded-md border px-3 py-2.5 font-mono text-sm outline-none"
        />
      </OutputPanel>
    </div>
  );
}
