"use client";

import { Download, ImageIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { FileDropzone } from "@/components/tools/shared/file-dropzone";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { downloadBlob } from "@/lib/utils/download";
import { formatBytes } from "@/lib/utils/format";
import { getImageDimensions, validateImageFiles } from "@/lib/utils/image-validate";

type BgRemoveResult = {
  blob: Blob;
  filename: string;
  originalSize: number;
  newSize: number;
};

function enhanceError(error: unknown): Error {
  const message = error instanceof Error ? error.message : String(error);
  const lower = message.toLowerCase();

  if (
    lower.includes("fetch") ||
    lower.includes("network") ||
    lower.includes("failed to load") ||
    lower.includes("timeout")
  ) {
    return new Error("Model download failed. Check your internet connection and try again.");
  }

  if (
    lower.includes("memory") ||
    lower.includes("array buffer") ||
    lower.includes("allocation") ||
    lower.includes("out of bounds")
  ) {
    return new Error("Image is too large. Try a smaller image (under 5MB for best results).");
  }

  return new Error(`Background removal failed: ${message}`);
}

export function BackgroundRemoverTool() {
  const [file, setFile] = useState<File | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [imageURL, setImageURL] = useState<string | null>(null);
  const [resultURL, setResultURL] = useState<string | null>(null);

  const { state, result, error, progress, run, reset, setProgress, isProcessing } =
    useToolState<BgRemoveResult>();

  useEffect(() => {
    if (!file) {
      setImageURL(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setImageURL(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  useEffect(() => {
    if (!result) {
      setResultURL(null);
      return;
    }

    const url = URL.createObjectURL(result.blob);
    setResultURL(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [result]);

  const handleFiles = async (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;

    const { valid, rejected } = await validateImageFiles([selected]);
    if (valid.length === 0) {
      toast.error(rejected[0]?.reason ?? "Not a supported image");
      setFile(null);
      setDimensions(null);
      reset();
      return;
    }

    setFile(selected);
    setDimensions(null);
    reset();

    try {
      const dims = await getImageDimensions(selected);
      setDimensions(dims);
    } catch {
      setDimensions(null);
    }
  };

  const handleRemove = async () => {
    if (!file) return;

    const source = file;

    await run(async () => {
      try {
        const { removeBackground } = await import("@imgly/background-removal");
        const blob = await removeBackground(source, {
          output: { format: "image/png" },
          progress: (_key, current, total) => {
            if (total > 0) {
              setProgress(Math.min(100, Math.round((current / total) * 100)));
            }
          },
        });
        const baseName = source.name.replace(/\.[^.]+$/, "");

        return {
          blob,
          filename: `${baseName}-nobg.png`,
          originalSize: source.size,
          newSize: blob.size,
        };
      } catch (thrown) {
        throw enhanceError(thrown);
      }
    });
  };

  const handleDownload = () => {
    if (!result) return;
    downloadBlob(result.blob, result.filename);
    toast.success(`Downloaded as ${result.filename}`);
  };

  const handleReset = () => {
    setFile(null);
    setDimensions(null);
    reset();
    toast.success("Cleared");
  };

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="IMAGE">
        <FileDropzone
          accept="image/png,image/jpeg,image/jpg,image/webp,.png,.jpg,.jpeg,.webp"
          multiple={false}
          maxSizeMB={20}
          label="Drop an image here or click to browse"
          hint="PNG, JPEG, or WebP up to 20MB. Any image from your phone or computer works. The background is found for you."
          onFiles={handleFiles}
          disabled={isProcessing}
        />

        {file ? (
          <div className="text-muted-foreground mt-3 rounded-md border border-amber-500/30 bg-amber-500/5 p-3 text-xs leading-relaxed">
            <span className="text-foreground font-medium">First use downloads ~40MB model. </span>
            The AI model runs entirely in your browser and is cached after the first download.
            Subsequent uses are much faster — typically 2-5 seconds per image. No image data is
            uploaded anywhere.
          </div>
        ) : null}

        {file && imageURL ? (
          <div className="mt-3 flex flex-col gap-3">
            <div className="border-line bg-background flex items-center gap-3 rounded-md border p-3">
              <ImageIcon className="text-muted-foreground h-4 w-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{file.name}</p>
                <p className="text-muted-foreground font-mono text-xs">
                  {dimensions ? `${dimensions.width} × ${dimensions.height} · ` : ""}
                  {formatBytes(file.size)}
                </p>
              </div>
            </div>
            <div className="border-line bg-background flex justify-center rounded-md border p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageURL} alt="Input preview" className="max-h-64 object-contain" />
            </div>
          </div>
        ) : null}
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleRemove}
          disabled={!file || isProcessing}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-50"
        >
          {isProcessing ? "Removing…" : "Remove background"}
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
        emptyIcon="◐"
        emptyTitle="Background-removed image will appear here"
        emptyHint="Upload an image, then click Remove background"
        errorMessage={error ?? "Unknown error"}
        processingLabel="Removing background… (first use may take longer)"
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
        {result && resultURL ? (
          <div className="border-line bg-background rounded-md border p-4">
            <div
              className="flex justify-center"
              style={{
                backgroundImage:
                  "repeating-conic-gradient(#e5e7eb 0% 25%, #ffffff 0% 50%) 50% / 16px 16px",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={resultURL} alt="Result" className="max-h-64 object-contain" />
            </div>
            <p className="text-muted-foreground mt-3 text-center text-xs">
              Background removed · {formatBytes(result.newSize)} · Click Download above to save
            </p>
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
