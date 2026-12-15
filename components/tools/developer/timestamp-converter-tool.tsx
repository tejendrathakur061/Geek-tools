"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";

export function TimestampConverterTool() {
  const [now, setNow] = useState(Date.now());
  const [tsInput, setTsInput] = useState("1700000000");
  const [dateInput, setDateInput] = useState("2024-01-01T00:00:00Z");
  const [unit, setUnit] = useState<"s" | "ms">("s");

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const tsToDate = (raw: string): Date | null => {
    const n = Number(raw.trim());
    if (!Number.isFinite(n)) return null;
    const ms = unit === "s" ? n * 1000 : n;
    const d = new Date(ms);
    if (isNaN(d.getTime())) return null;
    return d;
  };

  const parsedTs = tsInput.trim() ? tsToDate(tsInput) : null;
  const parsedDate = dateInput.trim() ? new Date(dateInput) : null;
  const validDate = parsedDate && !isNaN(parsedDate.getTime()) ? parsedDate : null;

  const handleCopyTs = async () => {
    const copied = await copyToClipboard(String(Math.floor(now / 1000)));
    if (copied) toast.success("Copied current timestamp");
    else toast.error("Copy failed. Select the number and copy it yourself.");
  };

  const handleTryExample = () => {
    const current = new Date();
    setTsInput(String(Math.floor(current.getTime() / 1000)));
    setUnit("s");
    setDateInput(current.toISOString().replace(/\.\d{3}Z$/, "Z"));
  };

  const handleReset = () => {
    setTsInput("");
    setDateInput("");
    toast.success("Cleared");
  };

  const inputClass =
    "border-line bg-card text-foreground focus:border-line-strong h-9 w-full rounded-md border px-3 text-sm outline-none font-mono";

  const invalidTs = Boolean(tsInput.trim()) && !parsedTs;
  const invalidDate = Boolean(dateInput.trim()) && !validDate;
  const hasResult = Boolean(parsedTs || validDate);
  const hasError = invalidTs || invalidDate;

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="TIMESTAMP"
        action={<TryExample onLoad={handleTryExample} label="Use current time" />}
      >
        <div className="border-line bg-background rounded-md border p-3 text-sm">
          <span className="text-muted-foreground">Current Unix timestamp: </span>
          <span className="font-mono">{Math.floor(now / 1000)}</span>
          <span className="text-muted-foreground"> (ms: {now})</span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium" htmlFor="timestamp-input">
              Number → date
            </label>
            <span className="text-muted-foreground text-xs">
              Paste a Unix timestamp to see the date and time.
            </span>
            <div className="flex gap-2">
              <input
                id="timestamp-input"
                value={tsInput}
                onChange={(e) => setTsInput(e.target.value)}
                placeholder="Type a number, like 1700000000"
                className={inputClass}
              />
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as "s" | "ms")}
                className="border-line bg-card h-9 rounded-md border px-2 text-xs"
              >
                <option value="s">seconds</option>
                <option value="ms">milliseconds</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium" htmlFor="date-input">
              Date → number
            </label>
            <span className="text-muted-foreground text-xs">
              Type a date to get its Unix timestamp. Use a format like 2024-01-01T00:00:00Z.
            </span>
            <input
              id="date-input"
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              placeholder="Type a date, like 2024-01-01T00:00:00Z"
              className={inputClass}
            />
          </div>
        </div>
      </InputPanel>

      <OutputPanel
        state={hasError ? "error" : hasResult ? "success" : "idle"}
        status="READY"
        emptyIcon="◷"
        emptyTitle="Converted dates and numbers will appear here"
        emptyHint="Type a number or date above"
        errorMessage="That value isn't valid. Check the number or date format and try again."
        action={
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleCopyTs}
              className="text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors"
            >
              <Copy className="h-3 w-3" />
              Copy now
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
          {parsedTs ? (
            <div className="border-line bg-background rounded-md border p-3 text-xs">
              <p>ISO: {parsedTs.toISOString()}</p>
              <p>UTC: {parsedTs.toUTCString()}</p>
              <p>Local: {parsedTs.toString()}</p>
            </div>
          ) : null}
          {validDate ? (
            <div className="border-line bg-background rounded-md border p-3 text-xs">
              <p>Seconds: {Math.floor(validDate.getTime() / 1000)}</p>
              <p>Milliseconds: {validDate.getTime()}</p>
            </div>
          ) : null}
        </div>
      </OutputPanel>
    </div>
  );
}
