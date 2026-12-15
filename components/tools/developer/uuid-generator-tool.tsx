"use client";

import { CopyIconButton } from "@/components/tools/shared/copy-icon-button";
import { Copy, Download } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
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
      toast.success("Copied UUID to clipboard");
    } else {
      toast.error("Copy failed. Select the text and copy it yourself.");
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
    toast.success("Downloaded as uuids.txt");
  };

  const handleReset = () => {
    setUuids([]);
    toast.success("Cleared");
  };

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors disabled:opacity-50";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="OPTIONS" sublabel="CONFIG">
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">How many IDs?</span>
            <span className="text-muted-foreground text-xs">Pick a number from 1 to 100.</span>
            <input
              type="number"
              value={count}
              min={1}
              max={100}
              onChange={(e) => setCount(Number(e.target.value))}
              className="border-line bg-card text-foreground focus:border-line-strong h-9 rounded-md border px-3 text-sm transition-colors outline-none"
            />
            {invalid ? (
              <span className="text-destructive text-xs">
                Pick a number from 1 to 100 and try again.
              </span>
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
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleGenerate}
          disabled={invalid}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-50"
        >
          Generate UUIDs
        </button>
        <div className="flex-1" />
        <button
          type="button"
          onClick={handleReset}
          disabled={uuids.length === 0}
          className="text-muted-foreground hover:text-foreground h-9 rounded-md px-3 text-sm transition-colors disabled:opacity-50"
        >
          Reset
        </button>
      </div>

      <OutputPanel
        state={invalid ? "error" : uuids.length > 0 ? "success" : "idle"}
        status="READY"
        emptyIcon="#"
        emptyTitle="Your random IDs will appear here"
        emptyHint="Click Generate UUIDs above to create them"
        errorMessage="Pick a number from 1 to 100 and try again."
        action={
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleCopyAll}
              disabled={uuids.length === 0}
              className={ghostButton}
            >
              <Copy className="h-3 w-3" />
              Copy
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={uuids.length === 0}
              className={ghostButton}
            >
              <Download className="h-3 w-3" />
              Download
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium">
            Generated {uuids.length} UUID{uuids.length === 1 ? "" : "s"}
          </p>

          <div className="flex flex-col gap-2">
            {uuids.map((uuid, index) => (
              <div
                key={`${uuid}-${index}`}
                className="border-line bg-card flex items-center justify-between gap-2 rounded-md border p-2.5"
              >
                <code className="font-mono text-xs break-all">{uuid}</code>
                <CopyIconButton
                  onClick={() => handleCopyOne(uuid)}
                  ariaLabel="Copy UUID"
                  className="text-muted-foreground hover:text-foreground shrink-0 transition-colors"
                  iconClassName="h-3.5 w-3.5"
                />
              </div>
            ))}
          </div>
        </div>
      </OutputPanel>
    </div>
  );
}
