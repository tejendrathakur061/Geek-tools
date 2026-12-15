"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";

type Mode = "work" | "break";

export function PomodoroTimerTool() {
  const [workMinutes, setWorkMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [mode, setMode] = useState<Mode>("work");
  const [secondsLeft, setSecondsLeft] = useState(workMinutes * 60);
  const [running, setRunning] = useState(false);
  const [cycles, setCycles] = useState(0);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (mode === "work") {
            setCycles((c) => c + 1);
            setMode("break");
            toast.success("Work block done — take a break.");
            return breakMinutes * 60;
          }
          setMode("work");
          toast.success("Break done — back to work.");
          return workMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    };
  }, [running, mode, workMinutes, breakMinutes]);

  const reset = () => {
    setRunning(false);
    setMode("work");
    setSecondsLeft(workMinutes * 60);
    setCycles(0);
    toast.success("Cleared");
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  const inputClass =
    "border-line bg-card text-foreground focus:border-line-strong h-9 w-24 rounded-md border px-3 text-sm outline-none";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="OPTIONS" sublabel="TIMER">
        <div className="flex flex-wrap gap-4">
          <label className="flex flex-col gap-1 text-xs">
            Focus time (minutes)
            <span className="text-muted-foreground">How long to work before a break.</span>
            <input
              type="number"
              min={1}
              value={workMinutes}
              onChange={(e) => {
                const next = Number(e.target.value);
                setWorkMinutes(next);
                if (!running && mode === "work") setSecondsLeft(next * 60);
              }}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            Break time (minutes)
            <span className="text-muted-foreground">How long to rest between blocks.</span>
            <input
              type="number"
              min={1}
              value={breakMinutes}
              onChange={(e) => {
                const next = Number(e.target.value);
                setBreakMinutes(next);
                if (!running && mode === "break") setSecondsLeft(next * 60);
              }}
              className={inputClass}
            />
          </label>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => {
              setMode("work");
              setSecondsLeft(workMinutes * 60);
              setRunning(false);
            }}
            className={`h-8 rounded-md border px-3 text-xs transition-colors ${
              mode === "work"
                ? "border-line-strong bg-secondary text-foreground"
                : "border-line bg-card text-muted-foreground"
            }`}
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("break");
              setSecondsLeft(breakMinutes * 60);
              setRunning(false);
            }}
            className={`h-8 rounded-md border px-3 text-xs transition-colors ${
              mode === "break"
                ? "border-line-strong bg-secondary text-foreground"
                : "border-line bg-card text-muted-foreground"
            }`}
          >
            Break
          </button>
        </div>
      </InputPanel>

      <OutputPanel
        state="success"
        status="READY"
        emptyIcon="◷"
        emptyTitle="Timer will appear here"
        emptyHint="Set your times above and press Start"
      >
        <div className="flex flex-col items-center gap-4 py-2">
          <div
            className="font-mono text-5xl font-semibold tabular-nums"
            role="timer"
            aria-label="Time left"
          >
            {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
          </div>

          <p className="text-muted-foreground text-sm">
            {mode === "work" ? "Focus time" : "Break time"} · {cycles} completed
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setRunning((v) => !v)}
              className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm"
            >
              {running ? "Pause timer" : "Start timer"}
            </button>
            <button
              type="button"
              onClick={reset}
              className="border-line text-muted-foreground hover:text-foreground h-9 rounded-md border px-4 text-sm"
            >
              Reset
            </button>
          </div>
        </div>
      </OutputPanel>
    </div>
  );
}
