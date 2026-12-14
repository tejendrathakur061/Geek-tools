"use client";

import { PDFDocument } from "pdf-lib";
import { FileText } from "lucide-react";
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

type CompressResult = {
  blob: Blob;
  filename: string;
  originalSize: number;
  newSize: number;
  reductionPct: number;
};

const LARGE_FILE_BYTES = 25 * 1024 * 1024;

function toBlobPart(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  const copy = new Uint8Array(bytes.length);

  copy.set(bytes);

  return copy;
}

export function PdfCompressTool() {
  const [file, setFile] = useState<File | null>(null);
  const { state, result, error, run, reset } = useToolState<CompressResult>();

  const isProcessing = state === "processing";

  const handleFiles = async (incoming: File[]) => {
    const selected = incoming[0];

    if (!selected) {
      return;
    }

    const { valid, rejected } = await validatePdfFiles([selected]);

    if (valid.length === 0) {
      toast.error(rejected[0]?.reason ?? "Not a PDF file");
      return;
    }

    setFile(selected);
    reset();

    if (selected.size > LARGE_FILE_BYTES) {
      toast.warning("Large file — may be slow");
    }
  };

  const handleCompress = async () => {
    if (!file) {
      return;
    }

    const source = file;

    await run(async () => {
      const bytes = await source.arrayBuffer();
      const src = await PDFDocument.load(bytes);
      const outBytes = await src.save({ useObjectStreams: true, addDefaultPage: false });

      if (outBytes.byteLength >= bytes.byteLength) {
        throw new Error(
          "Structural compression didn't reduce this file — it's already well-optimized. Try a desktop tool for image-level compression.",
        );
      }

      const reductionPct = Math.round((1 - outBytes.byteLength / bytes.byteLength) * 100);
      const blob = new Blob([toBlobPart(outBytes)], { type: "application/pdf" });
      const baseName = source.name.replace(/\.pdf$/i, "");

      return {
        blob,
        filename: `${baseName}-compressed.pdf`,
        originalSize: bytes.byteLength,
        newSize: outBytes.byteLength,
        reductionPct,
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
    reset();
    toast.success("Reset");
  };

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
        <div className="border-line bg-card flex items-center gap-3 rounded-md border p-3">
          <FileText className="text-muted-foreground h-4 w-4 shrink-0" />

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm">{file.name}</p>
            <p className="text-muted-foreground font-mono text-xs">{formatBytes(file.size)}</p>
          </div>
        </div>
      ) : null}

      <div className="border-line bg-secondary/40 text-muted-foreground rounded-md border p-3 text-xs leading-relaxed">
        <span className="text-foreground font-medium">Structural compression only. </span>
        This removes redundant PDF structure — usually 5–30% smaller. Image-heavy PDFs will see less
        gain. For image re-encoding, use a desktop tool like Ghostscript.
      </div>

      <ActionBar
        onDownload={handleDownload}
        onReset={handleReset}
        downloadDisabled={!result || isProcessing}
        resetDisabled={isProcessing}
      >
        <button
          type="button"
          onClick={handleCompress}
          disabled={!file || isProcessing}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-8 rounded-md px-3 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          Compress
        </button>
      </ActionBar>

      <div>
        {isProcessing ? <ProcessingIndicator label="COMPRESSING…" /> : null}

        {state === "success" && result ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm">
              {result.reductionPct}% smaller · {formatBytes(result.originalSize)} →{" "}
              {formatBytes(result.newSize)}
            </p>
            <p className="text-muted-foreground text-xs">Click Download to save.</p>
          </div>
        ) : null}

        {state === "error" ? <ErrorPanel message={error ?? "Unknown error"} /> : null}

        {state === "idle" ? (
          <p className="text-muted-foreground py-8 text-center text-xs">
            Add a PDF to make it smaller.
          </p>
        ) : null}
      </div>

      <details className="mt-6 text-xs">
        <summary className="text-muted-foreground hover:text-foreground cursor-pointer">
          What this does / doesn&apos;t do
        </summary>
        <div className="text-muted-foreground mt-2 space-y-1 leading-relaxed">
          <p>
            This tool removes redundant PDF structure like unused object references and metadata. It
            does NOT recompress embedded images or fonts.
          </p>
          <p>
            If your PDF is mostly scanned images, savings will be minimal. For those cases, a
            desktop tool that recompresses images will save far more.
          </p>
        </div>
      </details>
    </div>
  );
}
