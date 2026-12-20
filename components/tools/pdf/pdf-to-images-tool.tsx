"use client";

import { Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
import { FileDropzone } from "@/components/tools/shared/file-dropzone";
import { StepHint } from "@/components/tools/shared/step-hint";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { downloadBlob } from "@/lib/utils/download";
import { readAsArrayBuffer, WARN_FILE_SIZE_BYTES } from "@/lib/utils/file";
import { formatBytes } from "@/lib/utils/format";
import { validatePdfFiles } from "@/lib/utils/pdf-validate";

type ImageFormat = "png" | "jpeg";
type RenderScale = 1 | 2 | 3;

type PdfJs = typeof import("pdfjs-dist");

const MAX_PAGES = 200;
const MANY_PAGES = 100;

const optionBase =
  "text-xs h-8 px-3 rounded-md border transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
const optionActive = "bg-secondary border-line-strong text-foreground";
const optionIdle = "bg-card border-line text-muted-foreground hover:bg-secondary";

async function loadPdfJs(): Promise<PdfJs> {
  const pdfjs = await import("pdfjs-dist");

  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  return pdfjs;
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number | undefined,
  pageNumber: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error(`Could not turn page ${pageNumber} into an image.`));
        }
      },
      mimeType,
      quality,
    );
  });
}

export function PdfToImagesTool() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<ImageFormat>("jpeg");
  const [scale, setScale] = useState<RenderScale>(2);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const firstPageBlob = useRef<Blob | null>(null);
  const { state, result, error, progress, run, reset, setProgress } = useToolState<{
    blob: Blob;
    filename: string;
  }>();

  const isProcessing = state === "processing";

  useEffect(() => {
    if (!previewUrl) {
      return;
    }

    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const handleFiles = async (files: File[]) => {
    const selected = files[0];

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

    if (selected.size > WARN_FILE_SIZE_BYTES) {
      toast.warning("Large file — processing may be slow");
    }

    setPreviewUrl(null);
    setFile(selected);
    setPageCount(null);
    reset();

    try {
      const pdfjs = await loadPdfJs();
      const bytes = await readAsArrayBuffer(selected);
      const loadingTask = pdfjs.getDocument({ data: new Uint8Array(bytes) });
      const doc = await loadingTask.promise;
      const pages = doc.numPages;

      await loadingTask.destroy();

      if (pages > MAX_PAGES) {
        toast.error(`PDF has too many pages (max ${MAX_PAGES} for browser processing)`);
        setFile(null);
        return;
      }

      setPageCount(pages);

      if (pages > MANY_PAGES) {
        toast.warning(`Large PDF (${pages} pages) — this may take a while`);
      }
    } catch {
      toast.error("We couldn't read that PDF. Check that it opens and try again.");
      setFile(null);
      setPageCount(null);
    }
  };

  const handleConvert = async () => {
    if (!file) {
      return;
    }

    const source = file;
    const imageFormat = format;
    const renderScale = scale;

    await run(async () => {
      const [{ default: JSZip }, pdfjs] = await Promise.all([import("jszip"), loadPdfJs()]);
      const bytes = await readAsArrayBuffer(source);
      const loadingTask = pdfjs.getDocument({ data: new Uint8Array(bytes) });
      const doc = await loadingTask.promise;
      const zip = new JSZip();
      const total = doc.numPages;
      const mimeType = imageFormat === "jpeg" ? "image/jpeg" : "image/png";
      const extension = imageFormat === "jpeg" ? "jpg" : "png";
      const quality = imageFormat === "jpeg" ? 0.92 : undefined;

      let firstBlob: Blob | null = null;

      try {
        for (let pageNumber = 1; pageNumber <= total; pageNumber += 1) {
          const page = await doc.getPage(pageNumber);

          try {
            const viewport = page.getViewport({ scale: renderScale });
            const canvas = document.createElement("canvas");

            canvas.width = Math.floor(viewport.width);
            canvas.height = Math.floor(viewport.height);

            const context = canvas.getContext("2d");

            if (!context) {
              throw new Error("This browser does not support canvas rendering.");
            }

            await page.render({ canvas, viewport }).promise;

            const blob = await canvasToBlob(canvas, mimeType, quality, pageNumber);

            if (!firstBlob) {
              firstBlob = blob;
            }

            zip.file(`page-${String(pageNumber).padStart(3, "0")}.${extension}`, blob);

            canvas.width = 0;
            canvas.height = 0;

            setProgress(Math.round((pageNumber / total) * 100));
          } finally {
            page.cleanup();
          }
        }
      } finally {
        await loadingTask.destroy();
      }

      firstPageBlob.current = firstBlob;

      const blob = await zip.generateAsync({ type: "blob" });
      const baseName = source.name.replace(/\.[^.]+$/, "") || "pages";

      return { blob, filename: `${baseName}-images.zip` };
    });

    if (firstPageBlob.current) {
      setPreviewUrl(URL.createObjectURL(firstPageBlob.current));
    }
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
    setPageCount(null);
    setFormat("jpeg");
    setScale(2);
    setPreviewUrl(null);
    firstPageBlob.current = null;
    reset();
    toast.success("Cleared");
  };

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="PDF">
        <StepHint step={1} total={3}>
          Upload one PDF.
        </StepHint>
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
          <p className="text-muted-foreground mt-3 font-mono text-xs">
            {file.name} · {pageCount === null ? "reading…" : `${pageCount} pages`} ·{" "}
            {formatBytes(file.size)}
          </p>
        ) : null}

        {file ? (
          <div className="mt-4 flex flex-col gap-3">
            <StepHint step={2} total={3}>
              Pick an image format.
            </StepHint>
            <div className="flex flex-col gap-1.5">
              <p className="text-muted-foreground text-xs font-medium">Image format</p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { value: "png", label: "PNG" },
                    { value: "jpeg", label: "JPEG" },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFormat(option.value)}
                    disabled={isProcessing}
                    aria-pressed={format === option.value}
                    className={`${optionBase} ${format === option.value ? optionActive : optionIdle}`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <AdvancedOptions label="More options">
              <div className="flex flex-col gap-1.5">
                <p className="text-muted-foreground text-xs font-medium">Image size</p>
                <div className="flex flex-wrap gap-2">
                  {([1, 2, 3] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setScale(option)}
                      disabled={isProcessing}
                      aria-pressed={scale === option}
                      className={`${optionBase} ${scale === option ? optionActive : optionIdle}`}
                    >
                      {option}x
                    </button>
                  ))}
                </div>
                <p className="text-muted-foreground text-xs">
                  2x is a good default. Higher sizes are sharper but larger.
                </p>
              </div>
            </AdvancedOptions>
          </div>
        ) : null}
      </InputPanel>

      <StepHint step={3} total={3}>
        Click Convert to images, then download the ZIP.
      </StepHint>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleConvert}
          disabled={!file || isProcessing}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-50"
        >
          Convert to images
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
        emptyIcon="▤"
        emptyTitle="Your page images will appear here"
        emptyHint="Upload a PDF, pick a format, then click Convert to images"
        errorMessage={error ?? "Unknown error"}
        processingLabel="Rendering pages…"
        progress={progress}
        action={
          <button
            type="button"
            onClick={handleDownload}
            className="text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors"
          >
            <Download className="h-3 w-3" />
            Download ZIP
          </button>
        }
      >
        {result ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm">
              Ready · {pageCount ?? "?"} pages · {formatBytes(result.blob.size)}
            </p>

            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Preview of the first page"
                className="border-line max-h-48 rounded-md border object-contain"
              />
            ) : null}

            <p className="text-muted-foreground text-xs">
              Download the ZIP to get every page as a {format === "jpeg" ? "JPEG" : "PNG"} image.
            </p>
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
