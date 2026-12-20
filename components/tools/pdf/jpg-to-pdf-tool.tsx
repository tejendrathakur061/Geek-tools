"use client";

import { ArrowDown, ArrowUp, Download, ImagePlus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { FileDropzone } from "@/components/tools/shared/file-dropzone";
import { StepHint } from "@/components/tools/shared/step-hint";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { downloadBlob } from "@/lib/utils/download";
import { formatBytes } from "@/lib/utils/format";

type JpgResult = { blob: Blob; filename: string; pageCount: number };

const MAX_IMAGES = 30;
const MAX_BYTES = 20 * 1024 * 1024;

const iconButton =
  "inline-flex h-7 w-7 items-center justify-center rounded-md border border-line bg-card text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

function toBlobPart(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  const copy = new Uint8Array(bytes.length);

  copy.set(bytes);

  return copy;
}

function isJpeg(file: File): boolean {
  return file.type === "image/jpeg" || /\.jpe?g$/i.test(file.name);
}

export function JpgToPdfTool() {
  const [files, setFiles] = useState<File[]>([]);
  const { state, result, error, progress, run, reset, setProgress } = useToolState<JpgResult>();

  const isProcessing = state === "processing";

  const handleFiles = (incoming: File[]) => {
    if (incoming.length === 0) {
      return;
    }

    const accepted: File[] = [];

    for (const file of incoming) {
      if (!isJpeg(file)) {
        toast.error(`${file.name} is not a JPG. Remove it and add a JPG photo.`);
        continue;
      }

      if (file.size > MAX_BYTES) {
        toast.error(`${file.name} is over 20MB. Use a smaller photo.`);
        continue;
      }

      accepted.push(file);
    }

    if (accepted.length === 0) {
      return;
    }

    const room = MAX_IMAGES - files.length;

    if (room <= 0) {
      toast.error("You can add up to 30 photos.");
      return;
    }

    if (accepted.length > room) {
      toast.error("You can add up to 30 photos.");
    }

    setFiles([...files, ...accepted.slice(0, room)]);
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

    await run(async () => {
      const { PDFDocument } = await import("pdf-lib");
      const pdf = await PDFDocument.create();

      for (let index = 0; index < selected.length; index += 1) {
        const file = selected[index];
        const image = await pdf.embedJpg(await file.arrayBuffer());
        const page = pdf.addPage([image.width, image.height]);

        page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });

        setProgress(((index + 1) / selected.length) * 100);
      }

      const outBytes = await pdf.save();

      return {
        blob: new Blob([toBlobPart(outBytes)], { type: "application/pdf" }),
        filename: "photos.pdf",
        pageCount: selected.length,
      };
    });
  };

  const handleDownload = () => {
    if (!result) {
      return;
    }

    downloadBlob(result.blob, result.filename);
    toast.success("Downloaded as photos.pdf");
  };

  const handleReset = () => {
    setFiles([]);
    reset();
    toast.success("Cleared");
  };

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="JPG IMAGES">
        <StepHint step={1} total={3}>
          Upload one or more JPG photos.
        </StepHint>
        <FileDropzone
          accept="image/jpeg,.jpg,.jpeg"
          multiple
          maxSizeMB={20}
          onFiles={handleFiles}
          label="Drop JPG photos here or click to browse"
          hint="JPG or JPEG up to 20MB each. Any photo from your phone or computer works."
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
                <ImagePlus className="text-muted-foreground h-4 w-4 shrink-0" />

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

            <p className="text-muted-foreground text-xs">
              Each photo becomes one PDF page at the photo&apos;s own size.
            </p>
          </div>
        ) : null}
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
          Create PDF ({files.length} {files.length === 1 ? "photo" : "photos"})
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
        emptyHint="Add JPG photos, set the order, then click Create PDF"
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
