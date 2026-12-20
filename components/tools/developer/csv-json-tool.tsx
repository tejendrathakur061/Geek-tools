"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import {
  fieldLabel,
  ghostButton,
  monoOutput,
  secondaryButton,
  selectInput,
  textArea,
} from "@/components/tools/shared/form-styles";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

const EXAMPLE_CSV = `name,role,age,city
Alice,Engineer,30,Mumbai
Bob,"Designer, Lead",28,Berlin
Cara,Manager,35,"New York"`;

const EXAMPLE_JSON = `[
  { "name": "Alice", "role": "Engineer", "age": 30 },
  { "name": "Bob", "role": "Designer", "age": 28 }
]`;

const DELIMITERS: Record<string, string> = { comma: ",", semicolon: ";", tab: "\t" };

function detectDelimiter(text: string): string {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const candidates = [",", ";", "\t"];
  let best = ",";
  let bestCount = -1;
  for (const candidate of candidates) {
    let count = 0;
    let inQuotes = false;
    for (const ch of firstLine) {
      if (ch === '"') inQuotes = !inQuotes;
      else if (!inQuotes && ch === candidate) count += 1;
    }
    if (count > bestCount) {
      bestCount = count;
      best = candidate;
    }
  }
  return best;
}

function parseCsv(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

function inferValue(value: string): unknown {
  if (value === "") return "";
  if (value === "true") return true;
  if (value === "false") return false;
  if (value === "null") return null;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  return value;
}

function csvToJson(text: string, delimiter: string, hasHeader: boolean, infer: boolean) {
  const rows = parseCsv(text, delimiter);
  if (rows.length === 0) throw new Error("The CSV is empty. Paste some rows first.");
  const clean = (v: string) => (infer ? inferValue(v) : v);
  if (!hasHeader) {
    return rows.map((row) => row.map(clean));
  }
  const headers = rows[0].map((h, i) => (h.trim() === "" ? `column_${i + 1}` : h.trim()));
  return rows.slice(1).map((row) => {
    const obj: Record<string, unknown> = {};
    headers.forEach((key, i) => {
      obj[key] = clean(row[i] ?? "");
    });
    return obj;
  });
}

function escapeCsv(value: string, delimiter: string): string {
  if (
    value.includes(delimiter) ||
    value.includes('"') ||
    value.includes("\n") ||
    value.includes("\r")
  ) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function jsonToCsv(text: string, delimiter: string): string {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new Error(
      `That JSON isn't valid (${error instanceof Error ? error.message : "parse error"}).`,
    );
  }
  const rows: Record<string, unknown>[] = Array.isArray(data)
    ? (data as Record<string, unknown>[])
    : [data as Record<string, unknown>];

  const flatRows = rows.map((row) =>
    row !== null && typeof row === "object" && !Array.isArray(row)
      ? row
      : ({ value: row } as Record<string, unknown>),
  );

  const keys: string[] = [];
  for (const row of flatRows) {
    for (const key of Object.keys(row)) {
      if (!keys.includes(key)) keys.push(key);
    }
  }
  if (keys.length === 0) throw new Error("The JSON has no keys to convert to CSV.");

  const stringifyCell = (cell: unknown): string => {
    if (cell === null || cell === undefined) return "";
    if (typeof cell === "object") return JSON.stringify(cell);
    return String(cell);
  };

  const lines = [keys.map((k) => escapeCsv(k, delimiter)).join(delimiter)];
  for (const row of flatRows) {
    lines.push(keys.map((key) => escapeCsv(stringifyCell(row[key]), delimiter)).join(delimiter));
  }
  return lines.join("\n");
}

export function CsvJsonTool() {
  const [mode, setMode] = useState<"csv-to-json" | "json-to-csv">("csv-to-json");
  const [input, setInput] = useState(EXAMPLE_CSV);
  const [delimiterKey, setDelimiterKey] = useState("comma");
  const [hasHeader, setHasHeader] = useState(true);
  const [inferTypes, setInferTypes] = useState(true);

  const result = useMemo(() => {
    if (!input.trim()) return { output: "", error: null };
    try {
      let output: string;
      if (mode === "csv-to-json") {
        const delimiter =
          delimiterKey === "auto" ? detectDelimiter(input) : DELIMITERS[delimiterKey];
        output = JSON.stringify(csvToJson(input, delimiter, hasHeader, inferTypes), null, 2);
      } else {
        const delimiter = delimiterKey === "auto" ? "," : DELIMITERS[delimiterKey];
        output = jsonToCsv(input, delimiter);
      }
      return { output, error: null };
    } catch (thrown) {
      return {
        output: "",
        error: thrown instanceof Error ? thrown.message : "Conversion failed.",
      };
    }
  }, [input, mode, delimiterKey, hasHeader, inferTypes]);

  const handleCopy = async () => {
    if (!result.output) return;
    const copied = await copyToClipboard(result.output);
    if (copied) toast.success("Copied to clipboard");
    else toast.error("Copy failed. Select the output and copy it yourself.");
  };

  const handleDownload = () => {
    if (!result.output) return;
    const isJson = mode === "csv-to-json";
    downloadText(
      result.output,
      isJson ? "data.json" : "data.csv",
      isJson ? "application/json" : "text/csv",
    );
    toast.success("Downloaded");
  };

  const handleReset = () => {
    setInput("");
    toast.success("Cleared");
  };

  const handleExample = () => {
    setMode("csv-to-json");
    setInput(EXAMPLE_CSV);
  };

  const state = !input.trim() ? "idle" : result.error ? "error" : "success";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel={mode === "csv-to-json" ? "CSV" : "JSON"}
        action={<TryExample onLoad={handleExample} />}
      >
        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setMode("csv-to-json");
              setInput(EXAMPLE_CSV);
            }}
            className={
              mode === "csv-to-json"
                ? "inline-flex h-10 items-center rounded-full bg-[#4f46e5] px-4 text-sm font-semibold text-white dark:bg-[#818cf8] dark:text-[#0b0f19]"
                : secondaryButton
            }
          >
            CSV → JSON
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("json-to-csv");
              setInput(EXAMPLE_JSON);
            }}
            className={
              mode === "json-to-csv"
                ? "inline-flex h-10 items-center rounded-full bg-[#4f46e5] px-4 text-sm font-semibold text-white dark:bg-[#818cf8] dark:text-[#0b0f19]"
                : secondaryButton
            }
          >
            JSON → CSV
          </button>
        </div>

        <label className={fieldLabel}>
          {mode === "csv-to-json" ? "CSV data" : "JSON data"}
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={10}
            spellCheck={false}
            placeholder={
              mode === "csv-to-json" ? "Paste CSV rows here…" : "Paste a JSON array here…"
            }
            className={`mt-1 ${textArea}`}
          />
        </label>

        <div className="mt-4 flex flex-wrap gap-4">
          <label className="flex flex-col gap-1 text-xs font-medium text-[#0f172a] dark:text-[#f8fafc]">
            Delimiter
            <select
              value={delimiterKey}
              onChange={(e) => setDelimiterKey(e.target.value)}
              className={`w-40 ${selectInput}`}
            >
              <option value="comma">Comma (,)</option>
              <option value="semicolon">Semicolon (;)</option>
              <option value="tab">Tab</option>
              {mode === "csv-to-json" ? <option value="auto">Auto detect</option> : null}
            </select>
          </label>

          {mode === "csv-to-json" ? (
            <>
              <label className="flex items-center gap-2 self-end pb-3 text-xs font-medium text-[#0f172a] dark:text-[#f8fafc]">
                <input
                  type="checkbox"
                  checked={hasHeader}
                  onChange={(e) => setHasHeader(e.target.checked)}
                  className="h-4 w-4 accent-[#4f46e5]"
                />
                First row is header
              </label>
              <label className="flex items-center gap-2 self-end pb-3 text-xs font-medium text-[#0f172a] dark:text-[#f8fafc]">
                <input
                  type="checkbox"
                  checked={inferTypes}
                  onChange={(e) => setInferTypes(e.target.checked)}
                  className="h-4 w-4 accent-[#4f46e5]"
                />
                Convert numbers & booleans
              </label>
            </>
          ) : null}
        </div>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={handleReset} className={secondaryButton}>
          Reset
        </button>
      </div>

      <OutputPanel
        state={state === "idle" ? "idle" : state === "error" ? "error" : "success"}
        status="READY"
        emptyIcon="{ }"
        emptyTitle="Your converted data will appear here"
        emptyHint="Paste CSV or JSON above. It converts as you type."
        errorMessage={result.error ?? "Conversion failed."}
        action={
          <div className="flex items-center gap-1">
            <button type="button" onClick={handleCopy} className={ghostButton}>
              <Copy className="h-3 w-3" />
              Copy
            </button>
            <button type="button" onClick={handleDownload} className={ghostButton}>
              <Download className="h-3 w-3" />
              Download
            </button>
          </div>
        }
      >
        <pre className={`${monoOutput} max-h-[500px] overflow-auto`}>{result.output}</pre>
      </OutputPanel>
    </div>
  );
}
