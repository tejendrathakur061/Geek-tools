"use client";

import { Download, FileText } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { FileDropzone } from "@/components/tools/shared/file-dropzone";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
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
      const { PDFDocument } = await import("pdf-lib");
      const bytes = await source.arrayBuffer();
      const src = await PDFDocument.load(bytes);
      const outBytes = await src.save({ useObjectStreams: true, addDefaultPage: false });

      if (outBytes.byteLength >= bytes.byteLength) {
        throw new Error(
          "This PDF is already well optimized, so we can't make it smaller. Try another PDF.",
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
    toast.success(`Downloaded as ${result.filename}`);
  };

  const handleReset = () => {
    setFile(null);
    reset();
    toast.success("Cleared");
  };

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="PDF">
        <FileDropzone
          accept="application/pdf,.pdf"
          multiple={false}
          maxSizeMB={200}
          onFiles={handleFiles}
          label="Drop a PDF here or click to browse"
          hint="One PDF, up to 200MB. Any PDF works — try one from your device."
          disabled={isProcessing}
        />

        {file ? (
          <div className="border-line bg-background mt-3 flex items-center gap-3 rounded-md border p-3">
            <FileText className="text-muted-foreground h-4 w-4 shrink-0" />

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">{file.name}</p>
              <p className="text-muted-foreground font-mono text-xs">{formatBytes(file.size)}</p>
            </div>
          </div>
        ) : null}

        <div className="border-line bg-background text-muted-foreground mt-3 rounded-md border p-3 text-xs leading-relaxed">
          <span className="text-foreground font-medium">How much smaller? </span>
          This tool removes extra data inside the PDF. It usually saves 5–30%. It does not shrink
          images, so scanned PDFs may not get much smaller.
        </div>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCompress}
          disabled={!file || isProcessing}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-50"
        >
          Compress PDF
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
        emptyIcon="↓"
        emptyTitle="Your smaller PDF will appear here"
        emptyHint="Upload a PDF, then click Compress PDF"
        errorMessage={error ?? "Unknown error"}
        processingLabel="Compressing…"
        action={
          <button
            type="button"
            onClick={handleDownload}
            className="text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors"
          >
            <Download className="h-3 w-3" />
            Download
          </button>
        }
      >
        {result ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm">
              {result.reductionPct}% smaller · {formatBytes(result.originalSize)} →{" "}
              {formatBytes(result.newSize)}
            </p>
            <p className="text-muted-foreground text-xs">Click Download above to save.</p>
          </div>
        ) : null}
      </OutputPanel>

      <details className="text-xs">
        <summary className="text-muted-foreground hover:text-foreground cursor-pointer">
          What this tool can and cannot do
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
