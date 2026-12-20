"use client";

import { ArrowDown, ArrowUp, Download, ImageIcon, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
import { FileDropzone } from "@/components/tools/shared/file-dropzone";
import { StepHint } from "@/components/tools/shared/step-hint";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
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
        reject(new Error("One image has no size. Try another image."));
        return;
      }

      const canvas = document.createElement("canvas");

      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext("2d");

      if (!context) {
        cleanup();
        reject(new Error("This browser can't convert that image. Try another image."));
        return;
      }

      context.drawImage(image, 0, 0, width, height);

      canvas.toBlob(async (blob) => {
        canvas.width = 0;
        canvas.height = 0;
        cleanup();

        if (!blob) {
          reject(new Error("We couldn't convert one image. Try a PNG or JPEG file."));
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
      reject(new Error("We couldn't read one image. Try another file."));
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
        toast.error(
          `${file.name} is not a PNG, JPEG, or WebP. Remove it and add a supported image.`,
        );
        continue;
      }

      if (file.size > MAX_BYTES) {
        toast.error(`${file.name} is over 20MB. Use a smaller image.`);
        continue;
      }

      accepted.push(file);
    }

    if (accepted.length === 0) {
      return;
    }

    const room = MAX_IMAGES - files.length;

    if (room <= 0) {
      toast.error("You can add up to 30 images.");
      return;
    }

    if (accepted.length > room) {
      toast.error("You can add up to 30 images.");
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
      const { PDFDocument } = await import("pdf-lib");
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
    toast.success("Downloaded as images.pdf");
  };

  const handleReset = () => {
    setFiles([]);
    setPageSize("a4");
    setMargin("small");
    reset();
    toast.success("Cleared");
  };

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="IMAGES">
        <StepHint step={1} total={3}>
          Upload one or more images.
        </StepHint>
        <FileDropzone
          accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
          multiple
          maxSizeMB={20}
          onFiles={handleFiles}
          label="Drop images here or click to browse"
          hint="PNG, JPEG, or WebP up to 20MB each. Any image from your phone or computer works."
          disabled={isProcessing}
        />

        {files.length > 0 ? (
          <div className="mt-4">
            <StepHint step={2} total={3}>
              Use the arrows to set the page order.
            </StepHint>
          </div>
        ) : null}

        {files.length > 0 ? (
          <div className="mt-3 flex flex-col gap-2">
            {files.map((file, index) => (
              <div
                key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
                className="border-line bg-background flex items-center gap-3 rounded-md border p-3"
              >
                <ImageIcon className="text-muted-foreground h-4 w-4 shrink-0" />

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

        <div className="mt-4 flex flex-col gap-3">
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

          <AdvancedOptions label="More options">
            <div className="flex flex-col gap-1.5">
              <p className="text-muted-foreground text-xs font-medium">Page margin</p>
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
          </AdvancedOptions>
        </div>
      </InputPanel>

      <StepHint step={3} total={3}>
        Click Create PDF, then download it.
      </StepHint>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCreate}
          disabled={files.length === 0 || isProcessing}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-50"
        >
          Create PDF ({files.length} {files.length === 1 ? "image" : "images"})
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
        emptyTitle="Your PDF will appear here"
        emptyHint="Add images, set the order, then click Create PDF"
        errorMessage={error ?? "Unknown error"}
        processingLabel="Creating PDF…"
        progress={progress}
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
              Ready · {result.pageCount} {result.pageCount === 1 ? "page" : "pages"} ·{" "}
              {formatBytes(result.blob.size)}
            </p>
            <p className="text-muted-foreground text-xs">Click Download above to save the PDF.</p>
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
