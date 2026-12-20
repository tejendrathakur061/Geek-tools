"use client";

import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Copy, Plus, Trash2 } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import {
  fieldLabel,
  ghostButton,
  monoOutput,
  primaryButton,
  secondaryButton,
  selectInput,
  textInput,
} from "@/components/tools/shared/form-styles";
import { copyToClipboard } from "@/lib/utils/copy";

type GradientType = "linear" | "radial" | "conic";
type Stop = { id: number; color: string; position: number };

const DEFAULT_STOPS: Stop[] = [
  { id: 1, color: "#4f46e5", position: 0 },
  { id: 2, color: "#ff5a36", position: 100 },
];

const EXAMPLE_STOPS: Stop[] = [
  { id: 1, color: "#4f46e5", position: 0 },
  { id: 2, color: "#db2777", position: 50 },
  { id: 3, color: "#ff5a36", position: 100 },
];

function buildGradient(type: GradientType, angle: number, stops: Stop[]): string {
  const ordered = [...stops].sort((a, b) => a.position - b.position);
  const stopList = ordered.map((stop) => `${stop.color} ${stop.position}%`).join(", ");
  if (type === "linear") return `linear-gradient(${angle}deg, ${stopList})`;
  if (type === "radial") return `radial-gradient(circle at 50% 50%, ${stopList})`;
  return `conic-gradient(from ${angle}deg, ${stopList})`;
}

export function CssGradientGeneratorTool() {
  const [type, setType] = useState<GradientType>("linear");
  const [angle, setAngle] = useState(135);
  const [stops, setStops] = useState<Stop[]>(DEFAULT_STOPS);
  const idRef = useRef(10);

  const gradient = useMemo(() => buildGradient(type, angle, stops), [type, angle, stops]);
  const cssCode = `background: ${gradient};`;

  const updateStop = (id: number, patch: Partial<Stop>) => {
    setStops((prev) => prev.map((stop) => (stop.id === id ? { ...stop, ...patch } : stop)));
  };

  const addStop = () => {
    idRef.current += 1;
    setStops((prev) => {
      const sorted = [...prev].sort((a, b) => a.position - b.position);
      const last = sorted[sorted.length - 1];
      const first = sorted[0];
      const position = Math.round((last.position + first.position) / 2);
      return [...prev, { id: idRef.current, color: "#14b8a6", position }];
    });
  };

  const removeStop = (id: number) => {
    setStops((prev) => (prev.length <= 2 ? prev : prev.filter((stop) => stop.id !== id)));
  };

  const handleCopy = async () => {
    const copied = await copyToClipboard(cssCode);
    if (copied) toast.success("Copied CSS");
    else toast.error("Copy failed. Select the CSS and copy it yourself.");
  };

  const handleReset = () => {
    setType("linear");
    setAngle(135);
    setStops(DEFAULT_STOPS);
    toast.success("Reset gradient");
  };

  const handleExample = () => {
    setType("linear");
    setAngle(135);
    setStops(EXAMPLE_STOPS);
  };

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="OPTIONS"
        sublabel="GRADIENT"
        action={<TryExample onLoad={handleExample} />}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className={fieldLabel}>
            Gradient type
            <select
              value={type}
              onChange={(e) => setType(e.target.value as GradientType)}
              className={`mt-1 ${selectInput}`}
            >
              <option value="linear">Linear</option>
              <option value="radial">Radial</option>
              <option value="conic">Conic</option>
            </select>
          </label>
          <label className={fieldLabel}>
            Angle ({angle}°)
            <input
              type="range"
              min={0}
              max={360}
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              className="mt-3 w-full accent-[#4f46e5]"
            />
          </label>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-medium text-[#0f172a] dark:text-[#f8fafc]">Color stops</p>
            <button
              type="button"
              onClick={addStop}
              className="inline-flex h-9 items-center gap-1 rounded-full border border-[#eef0f6] px-3 text-xs font-medium text-[#4f46e5] transition-colors hover:bg-[#f4f7ff] dark:border-[#1e293b] dark:text-[#818cf8] dark:hover:bg-[#0b0f19]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add stop
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {stops.map((stop) => (
              <div key={stop.id} className="flex items-center gap-2">
                <input
                  type="color"
                  value={stop.color}
                  onChange={(e) => updateStop(stop.id, { color: e.target.value })}
                  aria-label="Stop color"
                  className="h-11 w-12 cursor-pointer rounded-xl border border-[#eef0f6] bg-white p-1 dark:border-[#1e293b] dark:bg-[#0b0f19]"
                />
                <input
                  value={stop.color}
                  onChange={(e) => {
                    const value = e.target.value.trim();
                    if (/^#[0-9a-fA-F]{0,6}$/.test(value)) updateStop(stop.id, { color: value });
                  }}
                  aria-label="Stop color hex"
                  className={`w-28 font-mono ${textInput}`}
                />
                <div className="flex flex-1 items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={stop.position}
                    onChange={(e) => updateStop(stop.id, { position: Number(e.target.value) })}
                    aria-label="Stop position"
                    className="flex-1 accent-[#4f46e5]"
                  />
                  <span className="w-10 text-right font-mono text-xs text-[#64748b] dark:text-[#94a3b8]">
                    {stop.position}%
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeStop(stop.id)}
                  disabled={stops.length <= 2}
                  aria-label="Remove stop"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#64748b] transition-colors hover:bg-[#fff7f3] hover:text-[#ff5a36] disabled:opacity-30 dark:text-[#94a3b8] dark:hover:bg-[#1e293b]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={handleCopy} className={primaryButton}>
          <Copy className="h-4 w-4" />
          Copy CSS
        </button>
        <div className="flex-1" />
        <button type="button" onClick={handleReset} className={secondaryButton}>
          Reset
        </button>
      </div>

      <OutputPanel
        state="success"
        status="LIVE PREVIEW"
        emptyTitle="Gradient preview"
        action={
          <button type="button" onClick={handleCopy} className={ghostButton}>
            <Copy className="h-3 w-3" />
            Copy CSS
          </button>
        }
      >
        <div
          className="h-48 w-full rounded-xl border border-[#eef0f6] sm:h-64 dark:border-[#1e293b]"
          style={{ backgroundImage: gradient }}
          role="img"
          aria-label="Gradient preview"
        />
        <pre className={`mt-4 ${monoOutput}`}>{cssCode}</pre>
      </OutputPanel>
    </div>
  );
}
