"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";

const FALLBACK_TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Sao_Paulo",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Moscow",
  "Africa/Cairo",
  "Africa/Johannesburg",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Bangkok",
  "Asia/Shanghai",
  "Asia/Tokyo",
  "Asia/Seoul",
  "Australia/Sydney",
  "Pacific/Auckland",
];

const TIMEZONES: string[] = (() => {
  try {
    return Intl.supportedValuesOf("timeZone");
  } catch {
    return FALLBACK_TIMEZONES;
  }
})();

function todayIso(): string {
  const now = new Date();
  return (
    now.getFullYear() +
    "-" +
    String(now.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(now.getDate()).padStart(2, "0")
  );
}

function nowTime(): string {
  const now = new Date();
  return String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
}

function getUtcFromZoned(dateStr: string, timeStr: string, timeZone: string): Date {
  const localUtc = new Date(`${dateStr}T${timeStr}:00Z`);
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = formatter.formatToParts(localUtc);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const y = get("year");
  const mo = get("month");
  const d = get("day");
  const h = get("hour") === "24" ? "00" : get("hour");
  const mi = get("minute");
  const zonedAsUtc = new Date(`${y}-${mo}-${d}T${h}:${mi}:00Z`);
  const diff = zonedAsUtc.getTime() - localUtc.getTime();
  return new Date(localUtc.getTime() - diff);
}

function getDateStr(utcDate: Date, timeZone: string): string {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return fmt.format(utcDate);
}

function formatInZone(utcDate: Date, timeZone: string) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZoneName: "shortOffset",
  });
  const parts = fmt.formatToParts(utcDate);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const hour = get("hour") === "24" ? "00" : get("hour");
  const minute = get("minute");
  const offset = get("timeZoneName");

  const abbrFmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "short",
  });
  const abbr = abbrFmt.formatToParts(utcDate).find((p) => p.type === "timeZoneName")?.value ?? "";

  return {
    time: `${hour}:${minute}`,
    date: `${get("weekday")}, ${get("month")} ${get("day")}, ${get("year")}`,
    offset,
    abbreviation: abbr,
    dateStr: getDateStr(utcDate, timeZone),
  };
}

const detectedZone =
  typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC" : "UTC";

export function TimezoneConverterTool() {
  const [sourceDate, setSourceDate] = useState(todayIso());
  const [sourceTime, setSourceTime] = useState(nowTime());
  const [sourceZone, setSourceZone] = useState(detectedZone);
  const [targetZones, setTargetZones] = useState<string[]>([
    "America/New_York",
    "Europe/London",
    "Asia/Tokyo",
  ]);

  const sourceValid = TIMEZONES.includes(sourceZone);

  const utc = useMemo(() => {
    if (!sourceValid) return null;
    try {
      return getUtcFromZoned(sourceDate, sourceTime, sourceZone);
    } catch {
      return null;
    }
  }, [sourceDate, sourceTime, sourceZone, sourceValid]);

  const sourceFormatted = useMemo(() => {
    if (!utc) return null;
    return formatInZone(utc, sourceZone);
  }, [utc, sourceZone]);

  const handleAddZone = () => {
    setTargetZones((prev) => [...prev, detectedZone]);
  };

  const handleRemoveZone = (index: number) => {
    setTargetZones((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateZone = (index: number, value: string) => {
    setTargetZones((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleCopy = async () => {
    if (!utc || !sourceFormatted) return;
    const lines: string[] = [
      `Time: ${sourceDate} ${sourceTime} (${sourceZone}, ${sourceFormatted.offset})`,
    ];
    targetZones.forEach((zone) => {
      const f = formatInZone(utc, zone);
      lines.push(`${zone}: ${f.time} ${f.date} (${f.offset})`);
    });
    const copied = await copyToClipboard(lines.join("\n"));
    if (copied) toast.success("Copied all times");
    else toast.error("Copy failed. Select the times and copy them yourself.");
  };

  const handleTryExample = () => {
    setSourceDate(todayIso());
    setSourceTime(nowTime());
    setSourceZone(detectedZone);
    setTargetZones(["America/New_York", "Europe/London", "Asia/Tokyo"]);
  };

  const handleReset = () => {
    setSourceDate(todayIso());
    setSourceTime(nowTime());
    setSourceZone(detectedZone);
    setTargetZones(["America/New_York", "Europe/London", "Asia/Tokyo"]);
    toast.success("Cleared");
  };

  const datalistId = "tz-list";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="TIME" action={<TryExample onLoad={handleTryExample} />}>
        <p className="text-muted-foreground text-xs">
          Pick a date, time, and place. The other times update right away.
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Date</span>
            <input
              type="date"
              value={sourceDate}
              onChange={(e) => setSourceDate(e.target.value)}
              className="border-line bg-background text-foreground focus:border-line-strong h-10 rounded-md border px-3 text-sm outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Time</span>
            <input
              type="time"
              value={sourceTime}
              onChange={(e) => setSourceTime(e.target.value)}
              className="border-line bg-background text-foreground focus:border-line-strong h-10 rounded-md border px-3 text-sm outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Time zone</span>
            <span className="text-muted-foreground text-xs">Type a city or zone name.</span>
            <input
              list={datalistId}
              value={sourceZone}
              onChange={(e) => setSourceZone(e.target.value)}
              className="border-line bg-background text-foreground focus:border-line-strong h-10 rounded-md border px-3 text-sm outline-none"
            />
          </label>
        </div>

        <datalist id={datalistId}>
          {TIMEZONES.map((zone) => (
            <option key={zone} value={zone} />
          ))}
        </datalist>

        <div className="mt-4 flex flex-col gap-3">
          <p className="text-sm font-medium">Equivalent time in</p>
          {targetZones.map((zone, index) => {
            const valid = TIMEZONES.includes(zone);
            return (
              <div key={index}>
                <input
                  list={datalistId}
                  aria-label="Target time zone"
                  value={zone}
                  onChange={(e) => handleUpdateZone(index, e.target.value)}
                  className="border-line bg-background text-foreground focus:border-line-strong h-9 w-full rounded-md border px-3 text-sm outline-none"
                />
                {!valid ? (
                  <span className="text-destructive text-xs">
                    We don&apos;t know that time zone. Pick one from the list.
                  </span>
                ) : null}
              </div>
            );
          })}

          <AdvancedOptions label="More options">
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={handleAddZone}
                className="border-line bg-card text-foreground hover:bg-secondary h-8 w-fit rounded-md border px-3 text-xs transition-colors"
              >
                + Add time zone
              </button>
              {targetZones.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {targetZones.map((zone, index) => (
                    <button
                      key={`${zone}-${index}`}
                      type="button"
                      onClick={() => handleRemoveZone(index)}
                      className="border-line bg-card text-muted-foreground hover:text-foreground h-8 rounded-md border px-3 text-xs transition-colors"
                    >
                      Remove {zone}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </AdvancedOptions>
        </div>
      </InputPanel>

      <OutputPanel
        state={!sourceValid ? "error" : targetZones.length > 0 ? "success" : "idle"}
        status="READY"
        emptyIcon="◷"
        emptyTitle="Converted times will appear here"
        emptyHint="Pick a date, time, and time zone above"
        errorMessage="We don't know that time zone. Pick one from the list."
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
          {sourceFormatted ? (
            <p className="text-muted-foreground text-xs">
              Source: {sourceFormatted.time} {sourceFormatted.offset} ·{" "}
              {sourceFormatted.abbreviation}
            </p>
          ) : null}

          {targetZones.map((zone, index) => {
            const valid = TIMEZONES.includes(zone);
            const formatted = utc && valid ? formatInZone(utc, zone) : null;
            const dayDiffNote =
              formatted && formatted.dateStr !== sourceDate
                ? (() => {
                    const diff =
                      (new Date(formatted.dateStr + "T00:00:00").getTime() -
                        new Date(sourceDate + "T00:00:00").getTime()) /
                      86400000;
                    if (diff === 1) return "Next day";
                    if (diff === -1) return "Previous day";
                    if (diff > 1) return `${diff} days later`;
                    if (diff < -1) return `${Math.abs(diff)} days earlier`;
                    return null;
                  })()
                : null;

            return (
              <div key={index} className="border-line bg-background rounded-md border p-4">
                <p className="text-muted-foreground font-mono text-[10px] tracking-[0.12em] uppercase">
                  {zone}
                </p>
                {formatted ? (
                  <div className="mt-2">
                    <p className="text-2xl font-semibold tracking-tight">{formatted.time}</p>
                    <p className="text-muted-foreground text-sm">
                      {formatted.date} · {formatted.abbreviation} · {formatted.offset}
                    </p>
                    {dayDiffNote ? (
                      <p className="text-muted-foreground mt-1 text-xs">{dayDiffNote}</p>
                    ) : null}
                  </div>
                ) : (
                  <p className="text-muted-foreground mt-2 text-xs">
                    Enter a valid zone to see the time.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </OutputPanel>
    </div>
  );
}
