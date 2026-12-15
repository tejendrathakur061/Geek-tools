"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";

function parseField(field: string, min: number, max: number): number[] | null {
  const values = new Set<number>();
  for (const part of field.split(",")) {
    let step = 1;
    let range = part;
    if (part.includes("/")) {
      const [r, s] = part.split("/");
      range = r;
      step = Number(s);
      if (!Number.isFinite(step) || step <= 0) return null;
    }
    let start = min;
    let end = max;
    if (range !== "*" && range.includes("-")) {
      const [a, b] = range.split("-");
      start = Number(a);
      end = Number(b);
    } else if (range !== "*") {
      start = Number(range);
      end = Number(range);
    }
    if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
    if (start < min || end > max) return null;
    for (let v = start; v <= end; v += step) {
      values.add(v);
    }
  }
  return Array.from(values).sort((a, b) => a - b);
}

function nextRuns(expr: string, count: number): Date[] | null {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) return null;
  const mins = parseField(parts[0], 0, 59);
  const hours = parseField(parts[1], 0, 23);
  const doms = parseField(parts[2], 1, 31);
  const months = parseField(parts[3], 1, 12);
  const dows = parseField(parts[4], 0, 6);
  if (!mins || !hours || !doms || !months || !dows) return null;

  const minSet = new Set(mins);
  const hourSet = new Set(hours);
  const domSet = new Set(doms);
  const monthSet = new Set(months);
  const dowSet = new Set(dows);

  const results: Date[] = [];
  const d = new Date();
  d.setSeconds(0, 0);
  d.setMinutes(d.getMinutes() + 1);

  let guard = 0;
  while (results.length < count && guard < 100000) {
    guard++;
    if (
      minSet.has(d.getMinutes()) &&
      hourSet.has(d.getHours()) &&
      domSet.has(d.getDate()) &&
      monthSet.has(d.getMonth() + 1) &&
      dowSet.has(d.getDay())
    ) {
      results.push(new Date(d));
    }
    d.setMinutes(d.getMinutes() + 1);
  }
  return results;
}

export function CronParserTool() {
  const [expr, setExpr] = useState("*/5 * * * *");
  const [runs, setRuns] = useState<Date[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleParse = () => {
    const r = nextRuns(expr, 5);
    if (!r) {
      setError(
        "That schedule isn't valid. Use 5 parts: minute hour day month weekday. For example: */5 * * * *",
      );
      setRuns(null);
    } else {
      setError(null);
      setRuns(r);
      toast.success("Next 5 run times found");
    }
  };

  const handleCopy = async () => {
    if (!runs) return;
    const copied = await copyToClipboard(runs.map((d) => d.toISOString()).join("\n"));
    if (copied) toast.success("Copied 5 run times");
    else toast.error("Copy failed. Select the times and copy them yourself.");
  };

  const handleReset = () => {
    setExpr("");
    setRuns(null);
    setError(null);
    toast.success("Cleared");
  };

  const inputClass =
    "border-line bg-card text-foreground focus:border-line-strong h-9 w-full rounded-md border px-3 text-sm outline-none font-mono";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="CRON"
        action={<TryExample onLoad={() => setExpr("0 9 * * 1-5")} />}
      >
        <label className="flex flex-col gap-1 text-xs font-medium">
          Schedule (5 parts)
          <span className="text-muted-foreground font-normal">
            Minute, hour, day of month, month, and weekday. For example, */5 * * * * means every 5
            minutes.
          </span>
          <input
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            placeholder="Type a schedule, like */5 * * * *"
            className={inputClass}
          />
        </label>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleParse}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors"
        >
          Show next runs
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
        state={error ? "error" : runs ? "success" : "idle"}
        status="READY"
        emptyIcon="* * *"
        emptyTitle="Upcoming run times will appear here"
        emptyHint="Type a schedule above, then click Show next runs"
        errorMessage={error ?? "That schedule isn't valid."}
        action={
          <button
            type="button"
            onClick={handleCopy}
            className="text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors"
          >
            <Copy className="h-3 w-3" />
            Copy
          </button>
        }
      >
        {runs ? (
          <div className="border-line bg-card rounded-md border p-3 text-xs">
            <p className="mb-2 font-medium">Next 5 runs:</p>
            <ul className="space-y-1 font-mono">
              {runs.map((d, i) => (
                <li key={i}>{d.toLocaleString()}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
