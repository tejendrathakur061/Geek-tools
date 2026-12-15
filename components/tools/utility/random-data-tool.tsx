"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";
import {
  generateAddress,
  generateCity,
  generateCompany,
  generateCountry,
  generateDate,
  generateEmail,
  generateFirstName,
  generateFullName,
  generateJobTitle,
  generateLastName,
  generateNumber,
  generatePhone,
  generateUUID,
} from "@/lib/utils/random-data";

type DataType =
  | "full-name"
  | "first-name"
  | "last-name"
  | "email"
  | "phone"
  | "address"
  | "city"
  | "country"
  | "company"
  | "job-title"
  | "uuid"
  | "date"
  | "number";

type OutputFormat = "text" | "json" | "csv";

const DATA_TYPES: { id: DataType; label: string }[] = [
  { id: "full-name", label: "Full name" },
  { id: "first-name", label: "First name" },
  { id: "last-name", label: "Last name" },
  { id: "email", label: "Email" },
  { id: "phone", label: "Phone" },
  { id: "address", label: "Address" },
  { id: "city", label: "City" },
  { id: "country", label: "Country" },
  { id: "company", label: "Company" },
  { id: "job-title", label: "Job title" },
  { id: "uuid", label: "UUID" },
  { id: "date", label: "Date" },
  { id: "number", label: "Number" },
];

const PRIMARY_TYPES: DataType[] = ["full-name", "email", "phone", "address", "uuid"];

function generateValues(dataType: DataType, count: number): string[] {
  const map: Record<DataType, () => string> = {
    "full-name": generateFullName,
    "first-name": generateFirstName,
    "last-name": generateLastName,
    email: generateEmail,
    phone: generatePhone,
    address: generateAddress,
    city: generateCity,
    country: generateCountry,
    company: generateCompany,
    "job-title": generateJobTitle,
    uuid: generateUUID,
    date: generateDate,
    number: () => String(generateNumber()),
  };
  const fn = map[dataType];
  return Array.from({ length: count }, () => fn());
}

function formatOutput(values: string[], dataType: DataType, format: OutputFormat): string {
  if (format === "json") {
    const jsonValues = values.map((value) => (dataType === "number" ? Number(value) : value));
    return JSON.stringify(jsonValues, null, 2);
  }
  if (format === "csv") {
    return ["value", ...values].join("\n");
  }
  return values.join("\n");
}

export function RandomDataTool() {
  const [dataType, setDataType] = useState<DataType>("full-name");
  const [count, setCount] = useState(10);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("text");

  const { state, result, run, reset } = useToolState<{
    data: string;
    count: number;
    format: string;
  }>();

  const handleGenerate = () => {
    const safeCount = Math.min(1000, Math.max(1, Math.floor(count)));
    run(async () => {
      const values = generateValues(dataType, safeCount);
      return {
        data: formatOutput(values, dataType, outputFormat),
        count: safeCount,
        format: outputFormat,
      };
    });
  };

  useEffect(() => {
    handleGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const data = result?.data ?? "";

  const handleCopy = async () => {
    if (!data) return;
    const copied = await copyToClipboard(data);
    if (copied) toast.success("Copied data to clipboard");
    else toast.error("Copy failed. Select the data and copy it yourself.");
  };

  const handleDownload = () => {
    if (!data || !result) return;
    const ext = result.format === "json" ? "json" : result.format === "csv" ? "csv" : "txt";
    downloadText(data, `random-data.${ext}`);
    toast.success(`Downloaded as random-data.${ext}`);
  };

  const handleReset = () => {
    reset();
    toast.success("Cleared");
  };

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors disabled:opacity-50";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="OPTIONS" sublabel="CONFIG">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">What kind of data?</span>
            <div className="flex flex-wrap gap-2">
              {DATA_TYPES.filter(
                (type) => PRIMARY_TYPES.includes(type.id) || type.id === dataType,
              ).map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setDataType(type.id)}
                  className={`h-8 rounded-md border px-3 text-xs transition-colors ${
                    dataType === type.id
                      ? "border-line-strong bg-secondary text-foreground font-medium"
                      : "border-line bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">How many items?</span>
            <span className="text-muted-foreground text-xs">Pick 1 to 1000.</span>
            <input
              type="number"
              min={1}
              max={1000}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="border-line bg-card text-foreground focus:border-line-strong h-9 rounded-md border px-3 text-sm outline-none"
            />
            {count > 100 ? (
              <span className="text-muted-foreground text-xs">
                More than 100 items may make a large output.
              </span>
            ) : null}
          </label>

          <AdvancedOptions label="More options">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium">More data types</span>
                <div className="flex flex-wrap gap-2">
                  {DATA_TYPES.filter((type) => !PRIMARY_TYPES.includes(type.id)).map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setDataType(type.id)}
                      className={`h-8 rounded-md border px-3 text-xs transition-colors ${
                        dataType === type.id
                          ? "border-line-strong bg-secondary text-foreground font-medium"
                          : "border-line bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium">Output format</span>
                <div className="flex gap-2">
                  {[
                    { id: "text", label: "Plain text" },
                    { id: "json", label: "JSON" },
                    { id: "csv", label: "CSV" },
                  ].map((format) => (
                    <button
                      key={format.id}
                      type="button"
                      onClick={() => setOutputFormat(format.id as OutputFormat)}
                      className={`h-8 rounded-md border px-3 text-xs transition-colors ${
                        outputFormat === format.id
                          ? "border-line-strong bg-secondary text-foreground font-medium"
                          : "border-line bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {format.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </AdvancedOptions>
        </div>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleGenerate}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors"
        >
          Generate data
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
        state={state}
        status="READY"
        emptyIcon="⋮"
        emptyTitle="Random data will appear here"
        emptyHint="Click Generate data above to make more"
        errorMessage="Could not make random data. Try again."
        action={
          <div className="flex items-center gap-1">
            <button type="button" onClick={handleCopy} disabled={!data} className={ghostButton}>
              <Copy className="h-3 w-3" />
              Copy
            </button>
            <button type="button" onClick={handleDownload} disabled={!data} className={ghostButton}>
              <Download className="h-3 w-3" />
              Download
            </button>
          </div>
        }
      >
        {data && result ? (
          <div className="flex flex-col gap-2">
            <p className="text-muted-foreground text-xs">
              Generated {result.count} {dataType} items ({result.format} format,{" "}
              {new Blob([data]).size} bytes)
            </p>
            <pre className="border-line bg-background max-h-[500px] overflow-auto rounded-md border p-3 font-mono text-xs break-all whitespace-pre-wrap">
              {data}
            </pre>
            <p className="text-muted-foreground text-xs">Click Copy or Download above to save.</p>
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
