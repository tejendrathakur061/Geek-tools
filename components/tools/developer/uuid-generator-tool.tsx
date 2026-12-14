"use client";

import { Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ActionBar } from "@/components/tools/shared/action-bar";
import { OutputEmpty } from "@/components/tools/shared/output-empty";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

function generateUuidV4(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

export function UuidGeneratorTool() {
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [uuids, setUuids] = useState<string[]>([]);

  const invalid = count < 1 || count > 100 || Number.isNaN(count);

  const generate = () => {
    if (invalid) {
      setUuids([]);
      return;
    }

    const list = Array.from({ length: count }, () => {
      let id = generateUuidV4();
      if (!hyphens) id = id.replace(/-/g, "");
      if (uppercase) id = id.toUpperCase();
      return id;
    });

    setUuids(list);
  };

  useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, uppercase, hyphens]);

  const handleGenerate = () => {
    generate();
  };

  const handleCopyOne = async (uuid: string) => {
    const copied = await copyToClipboard(uuid);
    if (copied) {
      toast.success("Copied");
    } else {
      toast.error("Copy failed");
    }
  };

  const handleCopyAll = async () => {
    const copied = await copyToClipboard(uuids.join("\n"));
    if (copied) {
      toast.success(`Copied ${uuids.length} UUID${uuids.length === 1 ? "" : "s"}`);
    } else {
      toast.error("Copy failed");
    }
  };

  const handleDownload = () => {
    downloadText(uuids.join("\n"), "uuids.txt");
    toast.success("Downloaded");
  };

  const handleReset = () => {
    setUuids([]);
    toast.success("Reset");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="border-line bg-card flex flex-col gap-4 rounded-md border p-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">How many?</span>
          <input
            type="number"
            value={count}
            min={1}
            max={100}
            onChange={(e) => setCount(Number(e.target.value))}
            className="border-line bg-card text-foreground focus:border-line-strong h-9 rounded-md border px-3 text-sm transition-colors outline-none"
          />
          {invalid ? (
            <span className="text-destructive text-xs">Count must be between 1 and 100</span>
          ) : null}
        </label>

        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={uppercase}
            onChange={(e) => setUppercase(e.target.checked)}
            className="border-line bg-card accent-primary h-4 w-4 rounded border"
          />
          Uppercase
        </label>

        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={hyphens}
            onChange={(e) => setHyphens(e.target.checked)}
            className="border-line bg-card accent-primary h-4 w-4 rounded border"
          />
          Include hyphens (8-4-4-4-12 format)
        </label>
      </div>

      <ActionBar
        onDownload={handleDownload}
        onReset={handleReset}
        downloadDisabled={uuids.length === 0}
        resetDisabled={uuids.length === 0}
      >
        <button
          type="button"
          onClick={handleGenerate}
          disabled={invalid}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-8 rounded-md px-3 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          Generate
        </button>
      </ActionBar>

      <div>
        <p className="text-muted-foreground mb-2 font-mono text-[11px] tracking-[0.14em] uppercase">
          Output
        </p>
        {uuids.length > 0 ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">
                Generated {uuids.length} UUID{uuids.length === 1 ? "" : "s"}
              </p>
              <button
                type="button"
                onClick={handleCopyAll}
                className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs transition-colors"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy all
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {uuids.map((uuid, index) => (
                <div
                  key={`${uuid}-${index}`}
                  className="border-line bg-card flex items-center justify-between gap-2 rounded-md border p-2.5"
                >
                  <code className="font-mono text-xs break-all">{uuid}</code>
                  <button
                    type="button"
                    onClick={() => handleCopyOne(uuid)}
                    className="text-muted-foreground hover:text-foreground shrink-0 transition-colors"
                    aria-label="Copy UUID"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <OutputEmpty
            message="UUIDs will appear here."
            hint="Click Generate above to create UUIDs."
          />
        )}
      </div>
    </div>
  );
}
