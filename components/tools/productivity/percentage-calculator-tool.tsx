"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { copyToClipboard } from "@/lib/utils/copy";

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return Number(value.toFixed(6)).toString();
}

export function PercentageCalculatorTool() {
  const [a, setA] = useState("20");
  const [b, setB] = useState("100");
  const [c, setC] = useState("100");
  const [d, setD] = useState("120");

  const results = useMemo(() => {
    const x = Number(a);
    const y = Number(b);
    const from = Number(c);
    const to = Number(d);
    return {
      percentOf: Number.isFinite(x) && Number.isFinite(y) ? (x / 100) * y : null,
      whatPercent: Number.isFinite(x) && Number.isFinite(y) && y !== 0 ? (x / y) * 100 : null,
      change:
        Number.isFinite(from) && Number.isFinite(to) && from !== 0
          ? ((to - from) / from) * 100
          : null,
    };
  }, [a, b, c, d]);

  const handleCopy = async () => {
    const text = [
      `What is ${a}% of ${b}? = ${formatNumber(results.percentOf ?? NaN)}`,
      `${a} is what % of ${b}? = ${formatNumber(results.whatPercent ?? NaN)}%`,
      `Percentage change from ${c} to ${d} = ${formatNumber(results.change ?? NaN)}%`,
    ].join("\n");
    const copied = await copyToClipboard(text);
    if (copied) toast.success("Copied all results");
    else toast.error("Copy failed. Select the results and copy them yourself.");
  };

  const handleReset = () => {
    setA("");
    setB("");
    setC("");
    setD("");
    toast.success("Cleared");
  };

  const inputClass =
    "border-line bg-card text-foreground focus:border-line-strong h-9 w-full rounded-md border px-3 text-sm outline-none";

  const hasResult =
    results.percentOf !== null || results.whatPercent !== null || results.change !== null;

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="PERCENT">
        <p className="text-muted-foreground mb-3 text-xs">
          Change any number and the answers update right away.
        </p>

        <div className="flex flex-col gap-3">
          <div className="border-line bg-background rounded-md border p-4">
            <p className="mb-2 text-sm font-medium">What is X% of Y?</p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                aria-label="Percent"
                value={a}
                onChange={(e) => setA(e.target.value)}
                placeholder="X"
                className={inputClass}
              />
              <span className="text-muted-foreground text-sm">% of</span>
              <input
                type="number"
                aria-label="Number"
                value={b}
                onChange={(e) => setB(e.target.value)}
                placeholder="Y"
                className={inputClass}
              />
            </div>
          </div>

          <div className="border-line bg-background rounded-md border p-4">
            <p className="mb-2 text-sm font-medium">X is what % of Y?</p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                aria-label="First number"
                value={a}
                onChange={(e) => setA(e.target.value)}
                placeholder="X"
                className={inputClass}
              />
              <span className="text-muted-foreground text-sm">is what % of</span>
              <input
                type="number"
                aria-label="Second number"
                value={b}
                onChange={(e) => setB(e.target.value)}
                placeholder="Y"
                className={inputClass}
              />
            </div>
          </div>

          <div className="border-line bg-background rounded-md border p-4">
            <p className="mb-2 text-sm font-medium">Percentage change from X to Y</p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                aria-label="Starting number"
                value={c}
                onChange={(e) => setC(e.target.value)}
                placeholder="From"
                className={inputClass}
              />
              <span className="text-muted-foreground text-sm">to</span>
              <input
                type="number"
                aria-label="Ending number"
                value={d}
                onChange={(e) => setD(e.target.value)}
                placeholder="To"
                className={inputClass}
              />
            </div>
          </div>
        </div>
      </InputPanel>

      <OutputPanel
        state={hasResult ? "success" : "idle"}
        status="READY"
        emptyIcon="%"
        emptyTitle="Answers will appear here"
        emptyHint="Type numbers above to get answers"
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
        <div className="flex flex-col gap-3">
          <div className="border-line bg-background rounded-md border p-4">
            <p className="text-muted-foreground text-xs">
              {a || "X"}% of {b || "Y"}
            </p>
            <p className="font-mono text-lg font-semibold">
              {formatNumber(results.percentOf ?? NaN)}
            </p>
          </div>
          <div className="border-line bg-background rounded-md border p-4">
            <p className="text-muted-foreground text-xs">
              {a || "X"} is what % of {b || "Y"}
            </p>
            <p className="font-mono text-lg font-semibold">
              {results.whatPercent === null ? "—" : `${formatNumber(results.whatPercent)}%`}
            </p>
          </div>
          <div className="border-line bg-background rounded-md border p-4">
            <p className="text-muted-foreground text-xs">
              Change from {c || "X"} to {d || "Y"}
            </p>
            <p className="font-mono text-lg font-semibold">
              {results.change === null ? "—" : `${formatNumber(results.change)}%`}
            </p>
          </div>
        </div>
      </OutputPanel>
    </div>
  );
}
