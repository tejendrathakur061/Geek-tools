"use client";

import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";
import { useState } from "react";
import { toast } from "sonner";
import { ActionBar } from "@/components/tools/shared/action-bar";
import { ErrorPanel } from "@/components/tools/shared/error-panel";
import { FileDropzone } from "@/components/tools/shared/file-dropzone";
import { ProcessingIndicator } from "@/components/tools/shared/processing-indicator";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { downloadBlob } from "@/lib/utils/download";
import { formatBytes } from "@/lib/utils/format";
import { validatePdfFiles } from "@/lib/utils/pdf-validate";

type SplitMode = "ranges" | "everyN";

type SplitResult = { blob: Blob; filename: string; outputCount: number };

const MANY_PAGES = 500;

const optionBase =
  "text-xs h-8 px-3 rounded-md border transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
const optionActive = "bg-secondary border-line-strong text-foreground";
const optionIdle = "bg-card border-line text-muted-foreground hover:bg-secondary";

function parseRanges(input: string, maxPage: number): { pages: number[]; error?: string } {
  const trimmed = input.trim();

  if (trimmed === "") {
    return { pages: [], error: "Enter at least one page or range" };
  }

  const selected = new Set<number>();
  const tokens = trimmed.split(",");

  for (const rawToken of tokens) {
    const token = rawToken.trim();

    if (token === "") {
      return { pages: [], error: "Empty entry in the list" };
    }

    if (token.includes("-")) {
      const parts = token.split("-").map((part) => part.trim());

      if (parts.length !== 2) {
        return {
          pages: [],
          error: `Invalid range "${token}" — use the form 1-3`,
        };
      }

      const start = Number(parts[0]);
      const end = Number(parts[1]);

      if (!Number.isInteger(start) || !Number.isInteger(end)) {
        return {
          pages: [],
          error: `Invalid range "${token}" — use numbers only`,
        };
      }

      if (start < 1) {
        return { pages: [], error: "Page numbers start at 1" };
      }

      if (start > end) {
        return {
          pages: [],
          error: `Range ${token} is reversed — start must come before end`,
        };
      }

      if (end > maxPage) {
        return {
          pages: [],
          error: `Page ${end} exceeds document length (${maxPage} pages)`,
        };
      }

      for (let page = start; page <= end; page += 1) {
        selected.add(page);
      }

      continue;
    }

    const single = Number(token);

    if (!Number.isInteger(single)) {
      return { pages: [], error: `Invalid page "${token}" — use numbers only` };
    }

    if (single < 1) {
      return { pages: [], error: "Page numbers start at 1" };
    }

    if (single > maxPage) {
      return {
        pages: [],
        error: `Page ${single} exceeds document length (${maxPage} pages)`,
      };
    }

    selected.add(single);
  }

  const pages = [...selected].sort((a, b) => a - b).map((page) => page - 1);

  return { pages };
}

function toBlobPart(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  const copy = new Uint8Array(bytes.length);

  copy.set(bytes);

  return copy;
}

export function PdfSplitTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [mode, setMode] = useState<SplitMode>("everyN");
  const [rangesInput, setRangesInput] = useState("");
  const [everyN, setEveryN] = useState(1);

  const { state, result, error, progress, run, reset, setProgress } = useToolState<SplitResult>();

  const isProcessing = state === "processing";
  const rangeCheck = file && pageCount ? parseRanges(rangesInput, pageCount) : { pages: [] };
  const rangesInvalid = mode === "ranges" && Boolean(rangeCheck.error);
  const everyNInvalid =
    mode === "everyN" && (!Number.isInteger(everyN) || everyN < 1 || everyN > (pageCount ?? 1));

  const handleFiles = async (incoming: File[]) => {
    const selected = incoming[0];

    if (!selected) {
      return;
    }

    const { valid, rejected } = await validatePdfFiles([selected]);

    if (valid.length === 0) {
      toast.error(rejected[0]?.reason ?? "Not a PDF file");
      setFile(null);
      setPageCount(null);
      return;
    }

    setFile(selected);
    setPageCount(null);
    reset();

    try {
      const doc = await PDFDocument.load(await selected.arrayBuffer());
      const pages = doc.getPageCount();

      setPageCount(pages);
      setEveryN(1);

      if (pages > MANY_PAGES) {
        toast.warning(`Large PDF (${pages} pages) — this may take a while`);
      }
    } catch (thrown) {
      toast.error(
        thrown instanceof Error
          ? `Could not read this PDF: ${thrown.message}`
          : "Could not read this PDF.",
      );
      setFile(null);
      setPageCount(null);
    }
  };

  const handleSplit = async () => {
    if (!file || !pageCount) {
      return;
    }

    const source = file;
    const baseName = source.name.replace(/\.[^.]+$/, "") || "document";
    const splitMode = mode;
    const chunkSize = everyN;
    const requestedRanges = rangesInput;

    await run(async () => {
      const bytes = await source.arrayBuffer();
      const src = await PDFDocument.load(bytes);
      const total = src.getPageCount();

      if (splitMode === "everyN") {
        const chunks: number[][] = [];

        for (let index = 0; index < total; index += chunkSize) {
          chunks.push(
            Array.from(
              { length: Math.min(chunkSize, total - index) },
              (_, offset) => index + offset,
            ),
          );
        }

        if (chunks.length === 1) {
          return {
            blob: new Blob([bytes], { type: "application/pdf" }),
            filename: source.name,
            outputCount: 1,
          };
        }

        const zip = new JSZip();

        for (let index = 0; index < chunks.length; index += 1) {
          const out = await PDFDocument.create();
          const copied = await out.copyPages(src, chunks[index]);

          copied.forEach((page) => out.addPage(page));

          zip.file(`part-${String(index + 1).padStart(2, "0")}.pdf`, toBlobPart(await out.save()));

          setProgress(Math.round(((index + 1) / chunks.length) * 100));
        }

        const blob = await zip.generateAsync({ type: "blob" });

        return { blob, filename: `${baseName}-split.zip`, outputCount: chunks.length };
      }

      const { pages, error: rangeError } = parseRanges(requestedRanges, total);

      if (rangeError) {
        throw new Error(rangeError);
      }

      if (pages.length === 0) {
        throw new Error("No pages selected");
      }

      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, pages);

      copied.forEach((page) => out.addPage(page));

      const outBytes = await out.save();

      return {
        blob: new Blob([toBlobPart(outBytes)], { type: "application/pdf" }),
        filename: `${baseName}-selection.pdf`,
        outputCount: 1,
      };
    });
  };

  const handleDownload = () => {
    if (!result) {
      return;
    }

    downloadBlob(result.blob, result.filename);
    toast.success("Downloaded");
  };

  const handleReset = () => {
    setFile(null);
    setPageCount(null);
    setMode("everyN");
    setRangesInput("");
    setEveryN(1);
    reset();
    toast.success("Reset");
  };

  const modeHint =
    mode === "everyN"
      ? `The PDF is split into chunks of ${everyN} ${everyN === 1 ? "page" : "pages"}.`
      : "Use commas to separate ranges. Page numbers start at 1. Example: '1-3, 5, 7-10'.";

  return (
    <div className="flex flex-col gap-4">
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple={false}
        maxSizeMB={200}
        onFiles={handleFiles}
        label="Drop a PDF here or click to browse"
        hint="One PDF, up to 200MB"
        disabled={isProcessing}
      />

      {file ? (
        <p className="text-muted-foreground font-mono text-xs">
          {file.name} · {pageCount === null ? "reading…" : `${pageCount} pages`} ·{" "}
          {formatBytes(file.size)}
        </p>
      ) : null}

      {file ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <p className="text-muted-foreground text-xs font-medium">Split mode</p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { value: "everyN", label: "Split every N pages" },
                  { value: "ranges", label: "Split by page ranges" },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setMode(option.value)}
                  disabled={isProcessing}
                  aria-pressed={mode === option.value}
                  className={`${optionBase} ${mode === option.value ? optionActive : optionIdle}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {mode === "everyN" ? (
            <label className="flex flex-col gap-1.5">
              <span className="text-muted-foreground text-xs font-medium">Pages per file</span>
              <input
                type="number"
                min={1}
                max={pageCount ?? 1}
                value={everyN}
                disabled={isProcessing}
                onChange={(event) => setEveryN(Number(event.target.value))}
                className="border-line bg-card focus:border-line-strong h-8 w-24 rounded-md border px-2 font-mono text-xs outline-none"
              />
            </label>
          ) : (
            <label className="flex flex-col gap-1.5">
              <span className="text-muted-foreground text-xs font-medium">Page ranges</span>
              <input
                type="text"
                value={rangesInput}
                disabled={isProcessing}
                onChange={(event) => setRangesInput(event.target.value)}
                placeholder="e.g. 1-3, 5, 7-10"
                className="border-line bg-card focus:border-line-strong h-8 w-full max-w-sm rounded-md border px-2 font-mono text-xs outline-none"
              />
            </label>
          )}

          <p className="text-muted-foreground text-xs">{modeHint}</p>

          {mode === "ranges" && rangesInput.trim() !== "" ? (
            <p
              className={
                rangeCheck.error ? "text-destructive text-xs" : "text-muted-foreground text-xs"
              }
            >
              {rangeCheck.error
                ? `Invalid format: ${rangeCheck.error}`
                : `${rangeCheck.pages.length} ${rangeCheck.pages.length === 1 ? "page" : "pages"} selected`}
            </p>
          ) : null}
        </div>
      ) : null}

      <ActionBar
        onDownload={handleDownload}
        onReset={handleReset}
        downloadDisabled={!result || isProcessing}
        resetDisabled={isProcessing}
      >
        <button
          type="button"
          onClick={handleSplit}
          disabled={!file || rangesInvalid || everyNInvalid || isProcessing}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-8 rounded-md px-3 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          Split
        </button>
      </ActionBar>

      <div>
        {state === "processing" ? (
          <ProcessingIndicator progress={progress} label="SPLITTING…" />
        ) : null}

        {state === "success" && result ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm">
              Ready · {result.outputCount} {result.outputCount === 1 ? "file" : "files"} ·{" "}
              {formatBytes(result.blob.size)}
            </p>
            <p className="text-muted-foreground text-xs">
              {result.filename.endsWith(".zip")
                ? "The files are packed in one ZIP."
                : "A single PDF is ready."}{" "}
              Click Download to save.
            </p>
          </div>
        ) : null}

        {state === "error" ? <ErrorPanel message={error ?? "Unknown error"} /> : null}

        {state === "idle" ? (
          <p className="text-muted-foreground py-8 text-center text-xs">
            Your split files will appear here.
          </p>
        ) : null}
      </div>
    </div>
  );
}
