"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";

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

function parseDate(value: string): Date | null {
  if (!value) return null;
  const date = new Date(value + "T00:00:00");
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function AgeCalculatorTool() {
  const [birthDate, setBirthDate] = useState("1990-05-15");
  const [secondDate, setSecondDate] = useState(todayIso());

  const result = useMemo(() => {
    const birth = parseDate(birthDate);
    const target = parseDate(secondDate);

    if (!birth || !target) return null;
    if (birth > target) return { invalid: true as const };

    let years = target.getFullYear() - birth.getFullYear();
    let months = target.getMonth() - birth.getMonth();
    let days = target.getDate() - birth.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonthYear =
        target.getMonth() === 0 ? target.getFullYear() - 1 : target.getFullYear();
      const prevMonth = target.getMonth() === 0 ? 11 : target.getMonth() - 1;
      days += daysInMonth(prevMonthYear, prevMonth);
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const totalDays = Math.floor((target.getTime() - birth.getTime()) / 86400000);
    const totalWeeks = Math.floor(totalDays / 7);
    const totalHours = totalDays * 24;
    const totalMinutes = totalHours * 60;

    const dayOfWeek = birth.toLocaleDateString("en-US", { weekday: "long" });

    let nextYear = target.getFullYear();
    let nextBirthday = new Date(nextYear, birth.getMonth(), birth.getDate());
    if (nextBirthday < target) {
      nextYear += 1;
      nextBirthday = new Date(nextYear, birth.getMonth(), birth.getDate());
    }
    const daysUntilNextBirthday = Math.floor(
      (nextBirthday.getTime() - target.getTime()) / 86400000,
    );

    const feb29Note =
      birth.getMonth() === 1 && birth.getDate() === 29 && !isLeapYear(nextBirthday.getFullYear());

    return {
      invalid: false as const,
      years,
      months,
      days,
      totalDays,
      totalWeeks,
      totalHours,
      totalMinutes,
      dayOfWeek,
      nextBirthday,
      daysUntilNextBirthday,
      feb29Note,
    };
  }, [birthDate, secondDate]);

  const handleCopy = async () => {
    if (!result || result.invalid) return;
    const summary = `Born: ${birthDate}. Age: ${result.years}y ${result.months}m ${result.days}d. Next birthday in ${result.daysUntilNextBirthday} days.`;
    const copied = await copyToClipboard(summary);
    if (copied) toast.success("Copied age summary");
    else toast.error("Copy failed. Select the text and copy it yourself.");
  };

  const handleReset = () => {
    setBirthDate("");
    setSecondDate(todayIso());
    toast.success("Cleared");
  };

  const inputClass =
    "h-10 rounded-md border border-line bg-card px-3 text-sm focus:border-line-strong focus:outline-none";

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="DATE"
        action={<TryExample onLoad={() => setBirthDate("1995-06-15")} />}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Date of birth</span>
            <span className="text-muted-foreground text-xs">Pick the day you were born.</span>
            <input
              type="date"
              value={birthDate}
              max={todayIso()}
              onChange={(e) => setBirthDate(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Age at date</span>
            <span className="text-muted-foreground text-xs">
              Leave as today to see your current age.
            </span>
            <input
              type="date"
              value={secondDate}
              onChange={(e) => setSecondDate(e.target.value)}
              className={inputClass}
            />
          </label>
        </div>
      </InputPanel>

      <OutputPanel
        state={result?.invalid ? "error" : result ? "success" : "idle"}
        status="READY"
        emptyIcon="◷"
        emptyTitle="Age results will appear here"
        emptyHint="Enter your date of birth above"
        errorMessage="The birth date must be before the age date. Change one of the dates."
        action={
          <div className="flex items-center gap-1">
            <button type="button" onClick={handleCopy} className={ghostButton}>
              <Copy className="h-3 w-3" />
              Copy
            </button>
            <button type="button" onClick={handleReset} className={ghostButton}>
              Reset
            </button>
          </div>
        }
      >
        {result && !result.invalid ? (
          <div className="flex flex-col gap-4">
            <div>
              <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
                Your age
              </p>
              <p className="mt-1 text-4xl font-semibold tracking-tight md:text-5xl">
                {result.years} years, {result.months} months, {result.days} days
              </p>
            </div>

            <div className="border-line bg-line grid grid-cols-2 gap-px overflow-hidden rounded-md border md:grid-cols-4">
              {[
                { value: result.totalDays.toLocaleString(), label: "Total days" },
                { value: result.totalWeeks.toLocaleString(), label: "Total weeks" },
                { value: result.totalHours.toLocaleString(), label: "Total hours" },
                { value: result.totalMinutes.toLocaleString(), label: "Total minutes" },
              ].map((cell) => (
                <div key={cell.label} className="bg-card flex flex-col gap-1 p-4">
                  <span className="font-mono text-lg font-semibold tabular-nums">{cell.value}</span>
                  <span className="text-muted-foreground font-mono text-[10px] tracking-[0.12em] uppercase">
                    {cell.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-line bg-card rounded-md border p-4">
              <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
                Next birthday
              </p>
              <p className="mt-1 text-lg font-semibold">
                {result.daysUntilNextBirthday === 0
                  ? "Today"
                  : `In ${result.daysUntilNextBirthday} days`}
              </p>
              <p className="text-muted-foreground text-sm">
                {result.nextBirthday.toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
              {result.feb29Note ? (
                <p className="text-muted-foreground mt-2 text-xs">
                  Feb 29 birthdays: counted as Mar 1 in non-leap years.
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5 text-sm">
              <p>You were born on a {result.dayOfWeek}.</p>
              <p>
                You have lived through {result.years} {result.years === 1 ? "year" : "years"}.
              </p>
              <p>You&apos;ve slept approximately {Math.round(result.totalDays / 3)} days.</p>
            </div>
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
