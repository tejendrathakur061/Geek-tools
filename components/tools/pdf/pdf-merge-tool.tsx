"use client";

import type { PDFDocument } from "pdf-lib";
import { ArrowDown, ArrowUp, Download, FileText, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { FileDropzone } from "@/components/tools/shared/file-dropzone";
import { StepHint } from "@/components/tools/shared/step-hint";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { downloadBlob } from "@/lib/utils/download";
import { formatBytes } from "@/lib/utils/format";
import { validatePdfFiles } from "@/lib/utils/pdf-validate";

type MergeResult = {
  blob: Blob;
  filename: string;
  pageCount: number;
  pageCounts: number[];
};

const MANY_FILES = 10;
const LARGE_TOTAL_BYTES = 25 * 1024 * 1024;
const MANY_PAGES = 500;

const iconButton =
  "inline-flex h-7 w-7 items-center justify-center rounded-md border border-line bg-card text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

export function PdfMergeTool() {
  const [files, setFiles] = useState<File[]>([]);
  const { state, result, error, run, reset } = useToolState<MergeResult>();

  const isProcessing = state === "processing";

  const handleFiles = async (incoming: File[]) => {
    if (incoming.length === 0) {
      return;
    }

    const { valid, rejected } = await validatePdfFiles(incoming);

    if (rejected.length > 0) {
      toast.error(
        `${rejected.length} ${rejected.length === 1 ? "file" : "files"} rejected: not PDFs or too large`,
      );
    }

    if (valid.length === 0) {
      return;
    }

    const nextFiles = [...files, ...valid];
    const totalBytes = nextFiles.reduce((sum, file) => sum + file.size, 0);

    setFiles(nextFiles);

    if (nextFiles.length > MANY_FILES) {
      toast.warning("Many files — merging may be slow");
    }

    if (totalBytes > LARGE_TOTAL_BYTES) {
      toast.warning("Large files — merging may be slow");
    }
  };

  const moveUp = (index: number) => {
    if (index === 0) {
      return;
    }

    setFiles((current) => {
      const next = [...current];
      const [moved] = next.splice(index, 1);
      next.splice(index - 1, 0, moved);

      return next;
    });
  };

  const moveDown = (index: number) => {
    setFiles((current) => {
      if (index >= current.length - 1) {
        return current;
      }

      const next = [...current];
      const [moved] = next.splice(index, 1);
      next.splice(index + 1, 0, moved);

      return next;
    });
  };

  const remove = (index: number) => {
    setFiles((current) => current.filter((_, position) => position !== index));
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      return;
    }

    const selected = [...files];

    await run(async () => {
      const { PDFDocument } = await import("pdf-lib");
      const merged = await PDFDocument.create();
      const pageCounts: number[] = [];
      const sources: (PDFDocument | null)[] = [];

      try {
        for (const file of selected) {
          const bytes = await file.arrayBuffer();
          sources.push(await PDFDocument.load(bytes));
        }

        const totalPages = sources.reduce(
          (sum, source) => sum + (source ? source.getPageCount() : 0),
          0,
        );

        if (totalPages > MANY_PAGES) {
          toast.warning(`This merge has ${totalPages} pages — it may take a while`);
        }

        for (let index = 0; index < sources.length; index += 1) {
          const src = sources[index];

          try {
            if (!src) {
              continue;
            }

            const indices = src.getPageIndices();
            const copied = await merged.copyPages(src, indices);

            copied.forEach((page) => merged.addPage(page));

            pageCounts.push(indices.length);
          } finally {
            sources[index] = null;
          }
        }
      } finally {
        sources.fill(null);
      }

      const totalPages = pageCounts.reduce((sum, count) => sum + count, 0);
      const outBytes = await merged.save();
      const copy = new Uint8Array(outBytes.length);

      copy.set(outBytes);

      const blob = new Blob([copy], { type: "application/pdf" });

      return {
        blob,
        filename: "merged.pdf",
        pageCount: totalPages,
        pageCounts,
      };
    });
  };

  const handleDownload = () => {
    if (!result) {
      return;
    }

    downloadBlob(result.blob, result.filename);
    toast.success("Downloaded as merged.pdf");
  };

  const handleReset = () => {
    setFiles([]);
    reset();
    toast.success("Cleared");
  };

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="PDF">
        <StepHint step={1} total={3}>
          Upload two or more PDFs.
        </StepHint>
        <FileDropzone
          accept="application/pdf,.pdf"
          multiple
          maxSizeMB={200}
          onFiles={handleFiles}
          label="Drop PDF files here or click to browse"
          hint="Two or more PDFs, up to 200MB total. Any PDF works — try one from your device."
          disabled={isProcessing}
        />

        {files.length > 0 ? (
          <StepHint step={2} total={3}>
            Use the arrows to set the order.
          </StepHint>
        ) : null}

        {files.length > 0 ? (
          <div className="flex flex-col gap-2">
            {files.map((file, index) => (
              <div
                key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
                className="border-line bg-card flex items-center gap-3 rounded-md border p-3"
              >
                <FileText className="text-muted-foreground h-4 w-4 shrink-0" />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{file.name}</p>
                  <p className="text-muted-foreground font-mono text-xs">
                    {formatBytes(file.size)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveUp(index)}
                    disabled={index === 0 || isProcessing}
                    aria-label={`Move ${file.name} up`}
                    className={iconButton}
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => moveDown(index)}
                    disabled={index === files.length - 1 || isProcessing}
                    aria-label={`Move ${file.name} down`}
                    className={iconButton}
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => remove(index)}
                    disabled={isProcessing}
                    aria-label={`Remove ${file.name}`}
                    className={iconButton}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        <StepHint step={3} total={3}>
          Click Merge PDFs, then download the result.
        </StepHint>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleMerge}
          disabled={files.length < 2 || isProcessing}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-50"
        >
          Merge {files.length} PDFs
        </button>
        <div className="flex-1" />
        <button
          type="button"
          onClick={handleReset}
          disabled={isProcessing}
          className="text-muted-foreground hover:text-foreground h-9 rounded-md px-3 text-sm transition-colors disabled:opacity-50"
        >
          Reset
        </button>
      </div>

      <OutputPanel
        state={state}
        status="READY"
        emptyIcon="⬓"
        emptyTitle="Your merged PDF will appear here"
        emptyHint="Add two or more PDFs, then click Merge PDFs"
        errorMessage={error ?? "Unknown error"}
        processingLabel="Merging…"
        action={
          <button
            type="button"
            onClick={handleDownload}
            disabled={!result}
            className="text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors disabled:opacity-50"
          >
            <Download className="h-3 w-3" />
            Download
          </button>
        }
      >
        {result ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm">
              Merged · {result.pageCount} pages · {formatBytes(result.blob.size)}
            </p>

            <ul className="text-muted-foreground font-mono text-xs">
              {files.map((file, index) => (
                <li key={`${file.name}-${index}`}>
                  • {file.name} → {result.pageCounts[index] ?? 0} pages
                </li>
              ))}
            </ul>

            <p className="text-muted-foreground text-xs">Click Download above to save.</p>
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
