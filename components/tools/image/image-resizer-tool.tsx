"use client";

import { Download, ImageIcon, Link2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { FileDropzone } from "@/components/tools/shared/file-dropzone";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { downloadBlob } from "@/lib/utils/download";
import { formatBytes } from "@/lib/utils/format";
import {
  getImageDimensions,
  getImageExtensionFromMime,
  validateImageFiles,
} from "@/lib/utils/image-validate";

type ResizeResult = {
  blob: Blob;
  filename: string;
  newWidth: number;
  newHeight: number;
  originalSize: number;
  newSize: number;
};

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("We couldn't open that image. Try another file."));
    };
    image.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Failed to create image blob"));
          return;
        }
        resolve(blob);
      },
      type,
      quality,
    );
  });
}

const MAX_DIMENSION = 10000;

export function ImageResizerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [originalDimensions, setOriginalDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [width, setWidth] = useState<number | "">("");
  const [height, setHeight] = useState<number | "">("");
  const [lockAspect, setLockAspect] = useState(true);
  const [resultURL, setResultURL] = useState<string | null>(null);

  const { state, result, error, run, reset } = useToolState<ResizeResult>();

  useEffect(() => {
    if (!result) {
      setResultURL(null);
      return;
    }
    const url = URL.createObjectURL(result.blob);
    setResultURL(url);
    return () => URL.revokeObjectURL(url);
  }, [result]);

  const isProcessing = state === "processing";

  const handleFiles = async (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;

    const { valid, rejected } = await validateImageFiles([selected]);
    if (valid.length === 0) {
      toast.error(rejected[0]?.reason ?? "Not a supported image");
      setFile(null);
      setOriginalDimensions(null);
      setWidth("");
      setHeight("");
      return;
    }

    setFile(selected);
    reset();

    try {
      const dims = await getImageDimensions(selected);
      setOriginalDimensions(dims);
      setWidth(dims.width);
      setHeight(dims.height);
    } catch {
      setOriginalDimensions(null);
      setWidth("");
      setHeight("");
    }
  };

  const handleWidthChange = (value: string) => {
    if (value === "") {
      setWidth("");
      return;
    }
    const n = Number(value);
    setWidth(n);
    if (lockAspect && originalDimensions && n > 0) {
      setHeight(Math.round((n * originalDimensions.height) / originalDimensions.width));
    }
  };

  const handleHeightChange = (value: string) => {
    if (value === "") {
      setHeight("");
      return;
    }
    const n = Number(value);
    setHeight(n);
    if (lockAspect && originalDimensions && n > 0) {
      setWidth(Math.round((n * originalDimensions.width) / originalDimensions.height));
    }
  };

  const handlePreset = (factor: number) => {
    if (!originalDimensions) return;
    setWidth(Math.round(originalDimensions.width * factor));
    setHeight(Math.round(originalDimensions.height * factor));
  };

  const w = typeof width === "number" ? width : 0;
  const h = typeof height === "number" ? height : 0;

  const invalid =
    w < 1 || h < 1 || w > MAX_DIMENSION || h > MAX_DIMENSION || width === "" || height === "";

  const canResize = !!file && !invalid && !isProcessing;

  const handleResize = async () => {
    if (!file || invalid) return;

    const source = file;
    const targetW = Number(width);
    const targetH = Number(height);

    await run(async () => {
      const img = await loadImage(source);
      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("This browser can't resize images. Try another browser.");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const type = source.type || "image/png";
      const blob = await canvasToBlob(canvas, type, 0.92);
      canvas.width = 0;
      canvas.height = 0;

      const ext = getImageExtensionFromMime(blob.type);
      const baseName = source.name.replace(/\.[^.]+$/, "");

      return {
        blob,
        filename: `${baseName}-${targetW}x${targetH}.${ext}`,
        newWidth: targetW,
        newHeight: targetH,
        originalSize: source.size,
        newSize: blob.size,
      };
    });
  };

  const handleDownload = () => {
    if (!result) return;
    downloadBlob(result.blob, result.filename);
    toast.success(`Downloaded as ${result.filename}`);
  };

  const handleReset = () => {
    setFile(null);
    setOriginalDimensions(null);
    setWidth("");
    setHeight("");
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
          onFiles={handleFiles}
          label="Drop an image here or click to browse"
          hint="PNG, JPEG, or WebP up to 20MB. Any image from your phone or computer works."
          disabled={isProcessing}
        />

        {file && originalDimensions ? (
          <div className="border-line bg-background mt-3 flex items-center gap-3 rounded-md border p-3">
            <ImageIcon className="text-muted-foreground h-4 w-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">{file.name}</p>
              <p className="text-muted-foreground font-mono text-xs">
                Original: {originalDimensions.width} × {originalDimensions.height} ·{" "}
                {formatBytes(file.size)}
              </p>
            </div>
          </div>
        ) : null}

        {file ? (
          <div className="mt-4 flex flex-col gap-4">
            <div className="flex items-end gap-3">
              <label className="flex flex-1 flex-col gap-1.5">
                <span className="text-xs font-medium">Width (px)</span>
                <input
                  type="number"
                  value={width}
                  onChange={(e) => handleWidthChange(e.target.value)}
                  className="border-line bg-card text-foreground focus:border-line-strong h-9 rounded-md border px-3 text-sm transition-colors outline-none"
                  disabled={isProcessing}
                  min={1}
                  max={MAX_DIMENSION}
                />
              </label>

              <button
                type="button"
                onClick={() => setLockAspect((v) => !v)}
                aria-label={lockAspect ? "Unlock aspect ratio" : "Lock aspect ratio"}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border transition-colors ${
                  lockAspect
                    ? "border-line-strong bg-secondary text-foreground"
                    : "border-line bg-card text-muted-foreground"
                }`}
                disabled={isProcessing}
              >
                <Link2 className="h-4 w-4" />
              </button>

              <label className="flex flex-1 flex-col gap-1.5">
                <span className="text-xs font-medium">Height (px)</span>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => handleHeightChange(e.target.value)}
                  className="border-line bg-card text-foreground focus:border-line-strong h-9 rounded-md border px-3 text-sm transition-colors outline-none"
                  disabled={isProcessing}
                  min={1}
                  max={MAX_DIMENSION}
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              {[0.25, 0.5, 0.75, 1].map((factor) => (
                <button
                  key={factor}
                  type="button"
                  onClick={() => handlePreset(factor)}
                  disabled={isProcessing}
                  className="border-line bg-card text-muted-foreground hover:text-foreground rounded-md border px-2.5 py-1 text-xs transition-colors"
                >
                  {factor * 100}%
                </button>
              ))}
            </div>

            <div className="text-xs">
              {width === "" || height === "" ? null : w < 1 || h < 1 ? (
                <p className="text-destructive">Dimensions must be at least 1px</p>
              ) : w > MAX_DIMENSION || h > MAX_DIMENSION ? (
                <p className="text-destructive">Max dimension is 10000px</p>
              ) : (
                <p className="text-muted-foreground">
                  New size: {w} × {h} px
                </p>
              )}
            </div>
          </div>
        ) : null}
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleResize}
          disabled={!canResize}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-50"
        >
          Resize image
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
        emptyIcon="↔"
        emptyTitle="Your resized image will appear here"
        emptyHint="Upload an image, set a size, then click Resize image"
        errorMessage={error ?? "Unknown error"}
        processingLabel="Resizing…"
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
              Resized · {result.newWidth} × {result.newHeight} · {formatBytes(result.newSize)}
            </p>
            <p className="text-muted-foreground text-xs">
              {formatBytes(result.originalSize)} → {formatBytes(result.newSize)}
            </p>
            {resultURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={resultURL}
                alt="Resized preview"
                className="border-line mt-2 max-h-64 rounded-md border object-contain"
              />
            ) : null}
            <p className="text-muted-foreground text-xs">Click Download above to save.</p>
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
