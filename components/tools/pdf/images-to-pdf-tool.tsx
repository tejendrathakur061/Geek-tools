"use client";

import { PDFDocument } from "pdf-lib";
import { ArrowDown, ArrowUp, ImageIcon, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ActionBar } from "@/components/tools/shared/action-bar";
import { ErrorPanel } from "@/components/tools/shared/error-panel";
import { FileDropzone } from "@/components/tools/shared/file-dropzone";
import { ProcessingIndicator } from "@/components/tools/shared/processing-indicator";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { downloadBlob } from "@/lib/utils/download";
import { formatBytes } from "@/lib/utils/format";

type PageSize = "a4" | "letter" | "fit";
type Margin = "none" | "small" | "medium";

type ImagesResult = { blob: Blob; filename: string; pageCount: number };

const A4: [number, number] = [595.28, 841.89];
const LETTER: [number, number] = [612, 792];
const MARGIN_POINTS: Record<Margin, number> = { none: 0, small: 24, medium: 48 };

const MAX_IMAGES = 30;
const MAX_BYTES = 20 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];

const iconButton =
  "inline-flex h-7 w-7 items-center justify-center rounded-md border border-line bg-card text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

const optionBase =
  "text-xs h-8 px-3 rounded-md border transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
const optionActive = "bg-secondary border-line-strong text-foreground";
const optionIdle = "bg-card border-line text-muted-foreground hover:bg-secondary";

function toBlobPart(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  const copy = new Uint8Array(bytes.length);

  copy.set(bytes);

  return copy;
}

function convertToPng(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    const cleanup = () => {
      URL.revokeObjectURL(url);
      image.onload = null;
      image.onerror = null;
    };

    image.onload = () => {
      const width = image.naturalWidth;
      const height = image.naturalHeight;

      if (width === 0 || height === 0) {
        cleanup();
        reject(new Error(`${file.name}: image has no size`));
        return;
      }

      const canvas = document.createElement("canvas");

      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext("2d");

      if (!context) {
        cleanup();
        reject(new Error("Could not create a canvas to convert this image"));
        return;
      }

      context.drawImage(image, 0, 0, width, height);

      canvas.toBlob(async (blob) => {
        canvas.width = 0;
        canvas.height = 0;
        cleanup();

        if (!blob) {
          reject(new Error(`${file.name}: could not convert to PNG`));
          return;
        }

        try {
          resolve(await blob.arrayBuffer());
        } catch (thrown) {
          reject(thrown instanceof Error ? thrown : new Error(String(thrown)));
        }
      }, "image/png");
    };

    image.onerror = () => {
      cleanup();
      reject(new Error(`${file.name}: could not read this image`));
    };

    image.src = url;
  });
}

export function ImagesToPdfTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [pageSize, setPageSize] = useState<PageSize>("a4");
  const [margin, setMargin] = useState<Margin>("small");

  const { state, result, error, progress, run, reset, setProgress } = useToolState<ImagesResult>();

  const isProcessing = state === "processing";

  const handleFiles = (incoming: File[]) => {
    if (incoming.length === 0) {
      return;
    }

    const accepted: File[] = [];

    for (const file of incoming) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        toast.error(`${file.name}: unsupported format`);
        continue;
      }

      if (file.size > MAX_BYTES) {
        toast.error(`${file.name}: too large (20MB)`);
        continue;
      }

      accepted.push(file);
    }

    if (accepted.length === 0) {
      return;
    }

    const room = MAX_IMAGES - files.length;

    if (room <= 0) {
      toast.error("Max 30 images");
      return;
    }

    if (accepted.length > room) {
      toast.error("Max 30 images");
    }

    const next = [...files, ...accepted.slice(0, room)];

    setFiles(next);
    reset();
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

  const handleCreate = async () => {
    if (files.length === 0) {
      return;
    }

    const selected = [...files];
    const size = pageSize;
    const margins = MARGIN_POINTS[margin];

    await run(async () => {
      const pdf = await PDFDocument.create();

      for (let index = 0; index < selected.length; index += 1) {
        const file = selected[index];
        const bytes = await file.arrayBuffer();
        let image;

        if (file.type === "image/png") {
          image = await pdf.embedPng(bytes);
        } else if (file.type === "image/jpeg") {
          image = await pdf.embedJpg(bytes);
        } else {
          image = await pdf.embedPng(await convertToPng(file));
        }

        if (size === "fit") {
          const page = pdf.addPage([image.width, image.height]);

          page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
        } else {
          const [pw, ph] = size === "a4" ? A4 : LETTER;
          const availW = pw - 2 * margins;
          const availH = ph - 2 * margins;
          const scale = Math.min(availW / image.width, availH / image.height);
          const drawW = image.width * scale;
          const drawH = image.height * scale;
          const x = (pw - drawW) / 2;
          const y = (ph - drawH) / 2;
          const page = pdf.addPage([pw, ph]);

          page.drawImage(image, { x, y, width: drawW, height: drawH });
        }

        setProgress(((index + 1) / selected.length) * 100);
      }

      const outBytes = await pdf.save();
      const blob = new Blob([toBlobPart(outBytes)], { type: "application/pdf" });

      return { blob, filename: "images.pdf", pageCount: selected.length };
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
    setFiles([]);
    setPageSize("a4");
    setMargin("small");
    reset();
    toast.success("Reset");
  };

  return (
    <div className="flex flex-col gap-4">
      <FileDropzone
        accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
        multiple
        maxSizeMB={20}
        onFiles={handleFiles}
        label="Drop images here or click to browse"
        hint="PNG, JPEG, or WebP. Up to 20MB each."
        disabled={isProcessing}
      />

      {files.length > 0 ? (
        <div className="flex flex-col gap-2">
          {files.map((file, index) => (
            <div
              key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
              className="border-line bg-card flex items-center gap-3 rounded-md border p-3"
            >
              <ImageIcon className="text-muted-foreground h-4 w-4 shrink-0" />

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{file.name}</p>
                <p className="text-muted-foreground font-mono text-xs">{formatBytes(file.size)}</p>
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

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <p className="text-muted-foreground text-xs font-medium">Page size</p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { value: "a4", label: "A4" },
                { value: "letter", label: "Letter" },
                { value: "fit", label: "Fit image" },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setPageSize(option.value)}
                disabled={isProcessing}
                aria-pressed={pageSize === option.value}
                className={`${optionBase} ${pageSize === option.value ? optionActive : optionIdle}`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {pageSize === "fit" ? (
            <p className="text-muted-foreground text-xs">
              Fit image makes each page match its image&apos;s aspect ratio.
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-muted-foreground text-xs font-medium">Margin</p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { value: "none", label: "None" },
                { value: "small", label: "Small" },
                { value: "medium", label: "Medium" },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setMargin(option.value)}
                disabled={isProcessing}
                aria-pressed={margin === option.value}
                className={`${optionBase} ${margin === option.value ? optionActive : optionIdle}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ActionBar
        onDownload={handleDownload}
        onReset={handleReset}
        downloadDisabled={!result || isProcessing}
        resetDisabled={isProcessing}
      >
        <button
          type="button"
          onClick={handleCreate}
          disabled={files.length === 0 || isProcessing}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-8 rounded-md px-3 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          Create PDF ({files.length} {files.length === 1 ? "image" : "images"})
        </button>
      </ActionBar>

      <div>
        {isProcessing ? <ProcessingIndicator progress={progress} label="CREATING PDF…" /> : null}

        {state === "success" && result ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm">
              Ready · {result.pageCount} {result.pageCount === 1 ? "page" : "pages"} ·{" "}
              {formatBytes(result.blob.size)}
            </p>
            <p className="text-muted-foreground text-xs">Click Download to save the PDF.</p>
          </div>
        ) : null}

        {state === "error" ? <ErrorPanel message={error ?? "Unknown error"} /> : null}

        {state === "idle" ? (
          <p className="text-muted-foreground py-8 text-center text-xs">
            Add images to build a PDF.
          </p>
        ) : null}
      </div>
    </div>
  );
}
