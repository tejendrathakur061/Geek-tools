"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import {
  cardBox,
  fieldHint,
  fieldLabel,
  secondaryButton,
  textInput,
} from "@/components/tools/shared/form-styles";
import { copyToClipboard } from "@/lib/utils/copy";

const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";
const MAX_FRACTION_DIGITS = 16;

type Parsed = {
  negative: boolean;
  intPart: bigint;
  fracNum: bigint;
  fracDen: bigint;
};

function digitValue(ch: string): number {
  return DIGITS.indexOf(ch.toLowerCase());
}

function parseInBase(raw: string, base: number): Parsed {
  let text = raw.trim().toLowerCase();
  if (!text) throw new Error("Enter a number to convert.");
  let negative = false;
  if (text.startsWith("-")) {
    negative = true;
    text = text.slice(1);
  } else if (text.startsWith("+")) {
    text = text.slice(1);
  }
  const prefix = base === 2 ? "0b" : base === 8 ? "0o" : base === 16 ? "0x" : "";
  if (prefix && text.startsWith(prefix)) text = text.slice(2);
  if (!text) throw new Error("Enter a number to convert.");
  if ((text.match(/\./g) ?? []).length > 1) throw new Error("Use only one decimal point.");
  const dot = text.indexOf(".");
  const intStr = dot === -1 ? text : text.slice(0, dot);
  const fracStr = dot === -1 ? "" : text.slice(dot + 1);
  if (!intStr && !fracStr) throw new Error("Enter a number to convert.");

  const baseBig = BigInt(base);
  let intPart = BigInt(0);
  for (const ch of intStr) {
    const value = digitValue(ch);
    if (value < 0 || value >= base) {
      throw new Error(`"${ch}" is not a valid digit in base ${base}.`);
    }
    intPart = intPart * baseBig + BigInt(value);
  }

  let fracNum = BigInt(0);
  let fracDen = BigInt(1);
  for (const ch of fracStr) {
    const value = digitValue(ch);
    if (value < 0 || value >= base) {
      throw new Error(`"${ch}" is not a valid digit in base ${base}.`);
    }
    fracNum = fracNum * baseBig + BigInt(value);
    fracDen *= baseBig;
  }

  return { negative, intPart, fracNum, fracDen };
}

function formatInBase(parsed: Parsed, targetBase: number): string {
  const baseBig = BigInt(targetBase);
  const intStr = parsed.intPart.toString(targetBase);
  let fracStr = "";
  let num = parsed.fracNum;
  let count = 0;
  while (num > BigInt(0) && count < MAX_FRACTION_DIGITS) {
    num *= baseBig;
    const digit = num / parsed.fracDen;
    fracStr += DIGITS[Number(digit)];
    num %= parsed.fracDen;
    count += 1;
  }
  const out = fracStr ? `${intStr}.${fracStr}` : intStr;
  const isZero = parsed.intPart === BigInt(0) && parsed.fracNum === BigInt(0);
  return parsed.negative && !isZero ? `-${out}` : out;
}

const STANDARD_BASES = [
  { base: 2, label: "Binary" },
  { base: 8, label: "Octal" },
  { base: 10, label: "Decimal" },
  { base: 16, label: "Hexadecimal" },
];

export function BaseConverterTool() {
  const [input, setInput] = useState("255");
  const [fromBase, setFromBase] = useState("10");

  const baseNumber = Math.min(36, Math.max(2, Number(fromBase) || 10));

  const result = useMemo(() => {
    if (!input.trim())
      return { rows: [] as { label: string; base: number; value: string }[], error: null };
    try {
      if (!/^\d+$/.test(fromBase.trim()) || Number(fromBase) < 2 || Number(fromBase) > 36) {
        return { rows: [], error: "The input base must be a whole number between 2 and 36." };
      }
      const parsed = parseInBase(input, baseNumber);
      const rows = STANDARD_BASES.map((item) => ({
        label: item.label,
        base: item.base,
        value: formatInBase(parsed, item.base),
      }));
      if (![2, 8, 10, 16].includes(baseNumber)) {
        rows.push({
          label: `Base ${baseNumber}`,
          base: baseNumber,
          value: formatInBase(parsed, baseNumber),
        });
      }
      return { rows, error: null };
    } catch (thrown) {
      return {
        rows: [],
        error: thrown instanceof Error ? thrown.message : "Could not convert the number.",
      };
    }
  }, [input, fromBase, baseNumber]);

  const handleCopyAll = async () => {
    if (result.rows.length === 0) return;
    const text = result.rows.map((row) => `${row.label}: ${row.value}`).join("\n");
    const copied = await copyToClipboard(text);
    if (copied) toast.success("Copied all values");
    else toast.error("Copy failed. Select the text and copy it yourself.");
  };

  const handleCopyRow = async (label: string, value: string) => {
    const copied = await copyToClipboard(value);
    if (copied) toast.success(`Copied ${label}`);
    else toast.error("Copy failed.");
  };

  const handleReset = () => {
    setInput("");
    setFromBase("10");
    toast.success("Cleared");
  };

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="NUMBER"
        action={
          <TryExample
            onLoad={() => {
              setInput("255");
              setFromBase("10");
            }}
          />
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_140px]">
          <label className={fieldLabel}>
            Number
            <span className={fieldHint}>Digits, letters a–z, and an optional decimal point.</span>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="255"
              spellCheck={false}
              className={`mt-1 font-mono ${textInput}`}
            />
          </label>
          <label className={fieldLabel}>
            From base
            <span className={fieldHint}>2 to 36</span>
            <input
              value={fromBase}
              onChange={(e) => setFromBase(e.target.value.replace(/[^\d]/g, "").slice(0, 2))}
              inputMode="numeric"
              className={`mt-1 font-mono ${textInput}`}
            />
          </label>
        </div>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={handleReset} className={secondaryButton}>
          Reset
        </button>
      </div>

      <OutputPanel
        state={result.error ? "error" : result.rows.length > 0 ? "success" : "idle"}
        status={`Base ${baseNumber} · READY`}
        emptyIcon="01"
        emptyTitle="Converted values will appear here"
        emptyHint="Type a number and choose its base"
        errorMessage={result.error ?? "Could not convert the number."}
        action={
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-xs font-medium text-[#64748b] transition-colors hover:bg-[#f4f7ff] hover:text-[#4f46e5] dark:text-[#94a3b8] dark:hover:bg-[#1e293b] dark:hover:text-[#818cf8]"
          >
            <Copy className="h-3 w-3" />
            Copy all
          </button>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {result.rows.map((row) => (
            <div key={row.base} className={cardBox}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-medium tracking-wide text-[#64748b] uppercase dark:text-[#94a3b8]">
                  {row.label} (base {row.base})
                </p>
                <button
                  type="button"
                  onClick={() => handleCopyRow(row.label, row.value)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#64748b] transition-colors hover:bg-[#f4f7ff] hover:text-[#4f46e5] dark:text-[#94a3b8] dark:hover:bg-[#1e293b] dark:hover:text-[#818cf8]"
                  aria-label={`Copy ${row.label}`}
                >
                  <Copy className="h-3 w-3" />
                </button>
              </div>
              <p className="mt-1 font-mono text-sm font-semibold break-all text-[#0f172a] dark:text-[#f8fafc]">
                {row.value}
              </p>
            </div>
          ))}
        </div>
      </OutputPanel>
    </div>
  );
}
