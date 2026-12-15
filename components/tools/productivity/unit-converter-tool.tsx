"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";

type Unit = {
  id: string;
  name: string;
  symbol: string;
  factor: number;
  offset?: number;
};

type Category = {
  name: string;
  units: Unit[];
};

const CATEGORIES: Record<string, Category> = {
  length: {
    name: "Length",
    units: [
      { id: "mm", name: "Millimeter", symbol: "mm", factor: 0.001 },
      { id: "cm", name: "Centimeter", symbol: "cm", factor: 0.01 },
      { id: "m", name: "Meter", symbol: "m", factor: 1 },
      { id: "km", name: "Kilometer", symbol: "km", factor: 1000 },
      { id: "in", name: "Inch", symbol: "in", factor: 0.0254 },
      { id: "ft", name: "Foot", symbol: "ft", factor: 0.3048 },
      { id: "yd", name: "Yard", symbol: "yd", factor: 0.9144 },
      { id: "mi", name: "Mile", symbol: "mi", factor: 1609.344 },
      { id: "nmi", name: "Nautical mile", symbol: "nmi", factor: 1852 },
    ],
  },
  weight: {
    name: "Weight",
    units: [
      { id: "mg", name: "Milligram", symbol: "mg", factor: 0.000001 },
      { id: "g", name: "Gram", symbol: "g", factor: 0.001 },
      { id: "kg", name: "Kilogram", symbol: "kg", factor: 1 },
      { id: "t", name: "Metric ton", symbol: "t", factor: 1000 },
      { id: "oz", name: "Ounce", symbol: "oz", factor: 0.0283495 },
      { id: "lb", name: "Pound", symbol: "lb", factor: 0.453592 },
      { id: "st", name: "Stone", symbol: "st", factor: 6.35029 },
    ],
  },
  temperature: {
    name: "Temperature",
    units: [
      { id: "c", name: "Celsius", symbol: "°C", factor: 1, offset: 0 },
      { id: "f", name: "Fahrenheit", symbol: "°F", factor: 5 / 9, offset: -17.7778 },
      { id: "k", name: "Kelvin", symbol: "K", factor: 1, offset: -273.15 },
    ],
  },
  area: {
    name: "Area",
    units: [
      { id: "mm2", name: "Square millimeter", symbol: "mm²", factor: 0.000001 },
      { id: "cm2", name: "Square centimeter", symbol: "cm²", factor: 0.0001 },
      { id: "m2", name: "Square meter", symbol: "m²", factor: 1 },
      { id: "km2", name: "Square kilometer", symbol: "km²", factor: 1000000 },
      { id: "ha", name: "Hectare", symbol: "ha", factor: 10000 },
      { id: "ac", name: "Acre", symbol: "ac", factor: 4046.8564224 },
      { id: "ft2", name: "Square foot", symbol: "ft²", factor: 0.092903 },
      { id: "in2", name: "Square inch", symbol: "in²", factor: 0.00064516 },
      { id: "mi2", name: "Square mile", symbol: "mi²", factor: 2589988.11 },
    ],
  },
  volume: {
    name: "Volume",
    units: [
      { id: "ml", name: "Milliliter", symbol: "mL", factor: 0.001 },
      { id: "l", name: "Liter", symbol: "L", factor: 1 },
      { id: "m3", name: "Cubic meter", symbol: "m³", factor: 1000 },
      { id: "tsp", name: "Teaspoon (US)", symbol: "tsp", factor: 0.00492892 },
      { id: "tbsp", name: "Tablespoon (US)", symbol: "tbsp", factor: 0.0147868 },
      { id: "floz", name: "Fluid ounce (US)", symbol: "fl oz", factor: 0.0295735 },
      { id: "cup", name: "Cup (US)", symbol: "cup", factor: 0.236588 },
      { id: "pt", name: "Pint (US)", symbol: "pt", factor: 0.473176 },
      { id: "qt", name: "Quart (US)", symbol: "qt", factor: 0.946353 },
      { id: "gal", name: "Gallon (US)", symbol: "gal", factor: 3.78541 },
    ],
  },
  speed: {
    name: "Speed",
    units: [
      { id: "mps", name: "Meter per second", symbol: "m/s", factor: 1 },
      { id: "kph", name: "Kilometer per hour", symbol: "km/h", factor: 0.277778 },
      { id: "mph", name: "Mile per hour", symbol: "mph", factor: 0.44704 },
      { id: "knot", name: "Knot", symbol: "kn", factor: 0.514444 },
      { id: "fps", name: "Foot per second", symbol: "ft/s", factor: 0.3048 },
    ],
  },
  time: {
    name: "Time",
    units: [
      { id: "ms", name: "Millisecond", symbol: "ms", factor: 0.001 },
      { id: "s", name: "Second", symbol: "s", factor: 1 },
      { id: "min", name: "Minute", symbol: "min", factor: 60 },
      { id: "h", name: "Hour", symbol: "h", factor: 3600 },
      { id: "d", name: "Day", symbol: "d", factor: 86400 },
      { id: "wk", name: "Week", symbol: "wk", factor: 604800 },
      { id: "mo", name: "Month (30d)", symbol: "mo", factor: 2592000 },
      { id: "yr", name: "Year (365d)", symbol: "yr", factor: 31536000 },
    ],
  },
  data: {
    name: "Digital storage",
    units: [
      { id: "b", name: "Byte", symbol: "B", factor: 1 },
      { id: "kb", name: "Kilobyte", symbol: "KB", factor: 1000 },
      { id: "kib", name: "Kibibyte", symbol: "KiB", factor: 1024 },
      { id: "mb", name: "Megabyte", symbol: "MB", factor: 1000000 },
      { id: "mib", name: "Mebibyte", symbol: "MiB", factor: 1048576 },
      { id: "gb", name: "Gigabyte", symbol: "GB", factor: 1000000000 },
      { id: "gib", name: "Gibibyte", symbol: "GiB", factor: 1073741824 },
      { id: "tb", name: "Terabyte", symbol: "TB", factor: 1000000000000 },
    ],
  },
};

const DEFAULTS: Record<string, [string, string]> = {
  length: ["m", "ft"],
  weight: ["kg", "lb"],
  temperature: ["c", "f"],
  area: ["m2", "ft2"],
  volume: ["l", "gal"],
  speed: ["kph", "mph"],
  time: ["h", "min"],
  data: ["mb", "gb"],
};

function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return "Invalid";
  const abs = Math.abs(n);
  if (abs >= 1e15 || (abs < 1e-6 && n !== 0)) {
    return n.toExponential(6).replace(/\.?0+e/, "e");
  }
  return String(parseFloat(n.toPrecision(10)));
}

export function UnitConverterTool() {
  const [category, setCategory] = useState("length");
  const [fromUnit, setFromUnit] = useState(DEFAULTS.length[0]);
  const [toUnit, setToUnit] = useState(DEFAULTS.length[1]);
  const [value, setValue] = useState("100");

  const units = CATEGORIES[category].units;

  const result = useMemo(() => {
    if (value.trim() === "") return "—";
    const n = Number(value);
    if (!Number.isFinite(n)) return "Invalid";

    const from = units.find((u) => u.id === fromUnit);
    const to = units.find((u) => u.id === toUnit);
    if (!from || !to) return "—";

    const base = n * from.factor + (from.offset ?? 0);
    const converted = (base - (to.offset ?? 0)) / to.factor;
    return formatNumber(converted);
  }, [value, fromUnit, toUnit, units]);

  const handleCategoryChange = (next: string) => {
    setCategory(next);
    const [f, t] = DEFAULTS[next];
    setFromUnit(f);
    setToUnit(t);
    setValue("");
  };

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
    if (result !== "—" && result !== "Invalid") {
      setValue(result);
    }
  };

  const handleCopy = async () => {
    const copied = await copyToClipboard(result);
    if (copied) toast.success("Copied result");
    else toast.error("Copy failed. Select the result and copy it yourself.");
  };

  const handleTryExample = () => {
    setCategory("length");
    setFromUnit("m");
    setToUnit("ft");
    setValue("1");
  };

  const handleReset = () => {
    setCategory("length");
    setFromUnit(DEFAULTS.length[0]);
    setToUnit(DEFAULTS.length[1]);
    setValue("");
    toast.success("Cleared");
  };

  const selectClass =
    "h-10 w-full rounded-md border border-line bg-card px-3 text-sm focus:border-line-strong focus:outline-none";

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="UNIT" action={<TryExample onLoad={handleTryExample} />}>
        <div className="flex flex-wrap gap-2">
          {["length", "weight", "temperature"].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleCategoryChange(key)}
              className={`h-8 rounded-md border px-3 text-xs transition-colors ${
                category === key
                  ? "border-line-strong bg-secondary text-foreground"
                  : "border-line bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {CATEGORIES[key].name}
            </button>
          ))}
          {!["length", "weight", "temperature"].includes(category) ? (
            <button
              type="button"
              className="border-line-strong bg-secondary text-foreground h-8 rounded-md border px-3 text-xs"
            >
              {CATEGORIES[category].name}
            </button>
          ) : null}
        </div>

        <div className="mt-3">
          <AdvancedOptions label="More options">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium">More categories</span>
              <div className="flex flex-wrap gap-2">
                {["area", "volume", "speed", "time", "data"].map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleCategoryChange(key)}
                    className={`h-8 rounded-md border px-3 text-xs transition-colors ${
                      category === key
                        ? "border-line-strong bg-secondary text-foreground"
                        : "border-line bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {CATEGORIES[key].name}
                  </button>
                ))}
              </div>
            </div>
          </AdvancedOptions>
        </div>

        <div className="mt-4 grid grid-cols-1 items-end gap-4 md:grid-cols-[1fr_auto_1fr]">
          <div className="flex flex-col gap-2">
            <label className="text-muted-foreground font-mono text-xs uppercase">From</label>
            <select
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className={selectClass}
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.symbol})
                </option>
              ))}
            </select>
            <input
              type="text"
              aria-label="Value to convert"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Type a number, like 1"
              className="border-line bg-background text-foreground placeholder:text-muted-foreground focus:border-line-strong h-12 rounded-md border px-3 text-right font-mono text-lg outline-none"
            />
            <p className="text-muted-foreground text-xs">
              Type a number and the result updates right away.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap units"
            className="border-line bg-card text-muted-foreground hover:bg-secondary mx-auto flex h-10 w-10 items-center justify-center rounded-md border transition-colors"
          >
            ⇄
          </button>

          <div className="flex flex-col gap-2">
            <label className="text-muted-foreground font-mono text-xs uppercase">To</label>
            <select
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className={selectClass}
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>
      </InputPanel>

      <OutputPanel
        state={result === "—" ? "idle" : result === "Invalid" ? "error" : "success"}
        status="READY"
        emptyIcon="⇄"
        emptyTitle="Converted value will appear here"
        emptyHint="Type a number above to convert"
        errorMessage="That isn't a number. Type a number and try again."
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
        <div className="border-line bg-background rounded-md border p-6 text-center">
          <p className="font-mono text-3xl font-semibold tracking-tight">{result}</p>
          <p className="text-muted-foreground mt-2 text-xs">
            {value} {units.find((u) => u.id === fromUnit)?.symbol} →{" "}
            {units.find((u) => u.id === toUnit)?.symbol}
          </p>
        </div>
      </OutputPanel>
    </div>
  );
}
