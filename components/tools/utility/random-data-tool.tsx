"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ActionBar } from "@/components/tools/shared/action-bar";
import { OutputEmpty } from "@/components/tools/shared/output-empty";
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

  const { result, run, reset } = useToolState<{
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

  const data = result?.data ?? "";

  const handleCopy = async () => {
    if (!data) return;
    const copied = await copyToClipboard(data);
    if (copied) toast.success("Copied");
    else toast.error("Copy failed");
  };

  const handleDownload = () => {
    if (!data || !result) return;
    const ext = result.format === "json" ? "json" : result.format === "csv" ? "csv" : "txt";
    downloadText(data, `random-data.${ext}`);
    toast.success("Downloaded");
  };

  const handleReset = () => {
    reset();
    toast.success("Reset");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="border-line bg-card flex flex-col gap-4 rounded-md border p-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">Data type</span>
          <div className="flex flex-wrap gap-2">
            {DATA_TYPES.map((type) => (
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
          <span className="text-xs font-medium">How many?</span>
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
              Generating more than 100 items — output may be large.
            </span>
          ) : null}
        </label>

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

      <ActionBar
        onCopy={data ? handleCopy : undefined}
        onDownload={data ? handleDownload : undefined}
        onReset={handleReset}
        copyDisabled={!data}
        downloadDisabled={!data}
      >
        <button
          type="button"
          onClick={handleGenerate}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-8 rounded-md px-3 text-xs transition-colors"
        >
          Generate
        </button>
      </ActionBar>

      <div>
        <p className="text-muted-foreground mb-2 font-mono text-[11px] tracking-[0.14em] uppercase">
          Output
        </p>
        {data && result ? (
          <div className="flex flex-col gap-2">
            <p className="text-muted-foreground text-xs">
              Generated {result.count} {dataType} items ({result.format} format,{" "}
              {new Blob([data]).size} bytes)
            </p>
            <pre className="border-line bg-card max-h-[500px] overflow-auto rounded-md border p-3 font-mono text-xs break-all whitespace-pre-wrap">
              {data}
            </pre>
            <p className="text-muted-foreground text-xs">Click Copy or Download to save.</p>
          </div>
        ) : (
          <OutputEmpty
            message="Random data will appear here."
            hint="Configure options and click Generate."
          />
        )}
      </div>
    </div>
  );
}
