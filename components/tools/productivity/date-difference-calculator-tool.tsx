"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { copyToClipboard } from "@/lib/utils/copy";

function diffInDays(start: Date, end: Date): number {
  const ms = end.getTime() - start.getTime();
  return Math.round(ms / 86400000);
}

export function DateDifferenceCalculatorTool() {
  const [start, setStart] = useState("2024-01-01");
  const [end, setEnd] = useState("2024-12-31");

  const result = useMemo(() => {
    if (!start || !end) return null;
    const startDate = new Date(start);
    const endDate = new Date(end);
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) return null;

    const days = diffInDays(startDate, endDate);
    const weeks = Math.floor(Math.abs(days) / 7);
    const months =
      (endDate.getFullYear() - startDate.getFullYear()) * 12 +
      (endDate.getMonth() - startDate.getMonth());
    const years = endDate.getFullYear() - startDate.getFullYear();

    return { days, weeks, months, years, absoluteDays: Math.abs(days) };
  }, [start, end]);

  const handleCopy = async () => {
    if (!result) return;
    const copied = await copyToClipboard(
      `${start} to ${end}: ${result.absoluteDays} days, ${result.weeks} weeks, ${Math.abs(result.months)} months, ${Math.abs(result.years)} years.`,
    );
    if (copied) toast.success("Copied difference");
    else toast.error("Copy failed. Select the text and copy it yourself.");
  };

  const handleReset = () => {
    setStart("");
    setEnd("");
    toast.success("Cleared");
  };

  const inputClass =
    "border-line bg-card text-foreground focus:border-line-strong h-9 w-full rounded-md border px-3 text-sm outline-none";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="DATE">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-xs font-medium">
            Start date
            <span className="text-muted-foreground font-normal">The first day.</span>
            <input
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium">
            End date
            <span className="text-muted-foreground font-normal">The last day.</span>
            <input
              type="date"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className={inputClass}
            />
          </label>
        </div>
      </InputPanel>

      <OutputPanel
        state={result ? "success" : "idle"}
        status="READY"
        emptyIcon="◷"
        emptyTitle="The difference will appear here"
        emptyHint="Pick two dates above to compare them"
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
        {result ? (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <div className="border-line bg-background rounded-md border p-4 text-center">
                <p className="text-2xl font-semibold">{result.absoluteDays}</p>
                <p className="text-muted-foreground text-xs">days</p>
              </div>
              <div className="border-line bg-background rounded-md border p-4 text-center">
                <p className="text-2xl font-semibold">{result.weeks}</p>
                <p className="text-muted-foreground text-xs">weeks</p>
              </div>
              <div className="border-line bg-background rounded-md border p-4 text-center">
                <p className="text-2xl font-semibold">{Math.abs(result.months)}</p>
                <p className="text-muted-foreground text-xs">months</p>
              </div>
              <div className="border-line bg-background rounded-md border p-4 text-center">
                <p className="text-2xl font-semibold">{Math.abs(result.years)}</p>
                <p className="text-muted-foreground text-xs">years</p>
              </div>
            </div>
            {result.days < 0 ? (
              <p className="text-muted-foreground text-xs">
                The end date is before the start date.
              </p>
            ) : null}
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
