"use client";

import { ImageIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ActionBar } from "@/components/tools/shared/action-bar";
import { ErrorPanel } from "@/components/tools/shared/error-panel";
import { FileDropzone } from "@/components/tools/shared/file-dropzone";
import { ProcessingIndicator } from "@/components/tools/shared/processing-indicator";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { downloadBlob } from "@/lib/utils/download";
import { formatBytes } from "@/lib/utils/format";
import { getImageDimensions, validateImageFiles } from "@/lib/utils/image-validate";

type ConvertResult = {
  blob: Blob;
  filename: string;
  originalSize: number;
  newSize: number;
};

type TargetFormat = "png" | "jpeg" | "webp";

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
      reject(new Error("Failed to load image"));
    };
    image.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Encoding not supported in this browser"));
          return;
        }
        resolve(blob);
      },
      type,
      quality,
    );
  });
}

const formats: TargetFormat[] = ["png", "jpeg", "webp"];

const segmentedClass = (active: boolean) =>
  `h-8 rounded-md border px-3 text-xs transition-colors ${
    active
      ? "border-line-strong bg-secondary text-foreground"
      : "border-line bg-card text-muted-foreground hover:text-foreground"
  }`;

function formatLabel(f: TargetFormat) {
  return f === "jpeg" ? "JPEG" : f.toUpperCase();
}

function mimeOf(f: TargetFormat) {
  return `image/${f === "jpeg" ? "jpeg" : f}`;
}

export function ImageFormatConverterTool() {
  const [file, setFile] = useState<File | null>(null);
  const [dimensions, setDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [targetFormat, setTargetFormat] = useState<TargetFormat>("png");
  const [quality, setQuality] = useState(0.92);

  const { state, result, error, run, reset } = useToolState<ConvertResult>();

  const isProcessing = state === "processing";

  const originalFormat = file ? file.type.toLowerCase() : "";
  const originalExt = originalFormat.includes("jpeg")
    ? "jpeg"
    : originalFormat.includes("png")
      ? "png"
      : originalFormat.includes("webp")
        ? "webp"
        : "";

  const handleFiles = async (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;

    const { valid, rejected } = await validateImageFiles([selected]);
    if (valid.length === 0) {
      toast.error(rejected[0]?.reason ?? "Not a supported image");
      setFile(null);
      setDimensions(null);
      return;
    }

    setFile(selected);
    reset();

    try {
      const dims = await getImageDimensions(selected);
      setDimensions(dims);
    } catch {
      setDimensions(null);
    }

    // default target format: pick first different format if possible
    const orig = selected.type.toLowerCase();
    if (orig.includes("png")) setTargetFormat("jpeg");
    else if (orig.includes("jpeg")) setTargetFormat("png");
    else if (orig.includes("webp")) setTargetFormat("png");
    else setTargetFormat("png");
  };

  const handleConvert = async () => {
    if (!file) return;

    const source = file;

    await run(async () => {
      const img = await loadImage(source);
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas not supported");

      if (targetFormat === "jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);

      const mime = mimeOf(targetFormat);
      const q = targetFormat === "png" ? undefined : quality;

      let blob: Blob;
      try {
        blob = await canvasToBlob(canvas, mime, q);
      } catch {
        canvas.width = 0;
        canvas.height = 0;
        if (targetFormat === "webp") {
          throw new Error("WebP encoding not supported in this browser");
        }
        throw new Error("Encoding not supported in this browser");
      }
      canvas.width = 0;
      canvas.height = 0;

      const ext = targetFormat === "jpeg" ? "jpg" : targetFormat;
      const baseName = source.name.replace(/\.[^.]+$/, "");

      return {
        blob,
        filename: `${baseName}.${ext}`,
        originalSize: source.size,
        newSize: blob.size,
      };
    });
  };

  const handleDownload = () => {
    if (!result) return;
    downloadBlob(result.blob, result.filename);
    toast.success("Downloaded");
  };

  const handleReset = () => {
    setFile(null);
    setDimensions(null);
    reset();
    toast.success("Reset");
  };

  const showQuality = targetFormat === "jpeg" || targetFormat === "webp";
  const sameFormat = originalExt === targetFormat;

  return (
    <div className="flex flex-col gap-4">
      <FileDropzone
        accept="image/png,image/jpeg,image/jpg,image/webp,.png,.jpg,.jpeg,.webp"
        multiple={false}
        maxSizeMB={20}
        onFiles={handleFiles}
        label="Drop an image here or click to browse"
        hint="PNG, JPEG, or WebP up to 20MB"
        disabled={isProcessing}
      />

      {file ? (
        <div className="border-line bg-card flex items-center gap-3 rounded-md border p-3">
          <ImageIcon className="text-muted-foreground h-4 w-4 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm">{file.name}</p>
            <p className="text-muted-foreground font-mono text-xs">
              {dimensions
                ? `${dimensions.width} × ${dimensions.height} · ${formatBytes(file.size)} · ${originalExt.toUpperCase()}`
                : `${formatBytes(file.size)} · ${originalExt.toUpperCase()}`}
            </p>
          </div>
        </div>
      ) : null}

      {file ? (
        <div className="border-line bg-card flex flex-col gap-4 rounded-md border p-4">
          <div>
            <p className="mb-2 text-xs font-medium">Target format</p>
            <div className="flex flex-wrap gap-2">
              {formats.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setTargetFormat(f)}
                  disabled={isProcessing}
                  className={segmentedClass(targetFormat === f)}
                >
                  {formatLabel(f)}
                </button>
              ))}
            </div>
            {sameFormat ? (
              <p className="text-muted-foreground mt-2 text-xs">
                Converting to the same format will re-encode the image at the chosen quality.
              </p>
            ) : null}
            {targetFormat === "jpeg" && originalExt === "png" ? (
              <p className="text-muted-foreground mt-2 text-xs">
                PNG has transparency that JPEG can&apos;t store. Transparent areas will become
                white.
              </p>
            ) : null}
          </div>

          {showQuality ? (
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium" htmlFor="quality">
                  Quality
                </label>
                <span className="text-muted-foreground font-mono text-xs">
                  {quality.toFixed(2)}
                </span>
              </div>
              <input
                id="quality"
                type="range"
                min={0.5}
                max={1.0}
                step={0.02}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-2 w-full"
                disabled={isProcessing}
              />
            </div>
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
          onClick={handleConvert}
          disabled={!file || isProcessing}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-8 rounded-md px-3 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          Convert
        </button>
      </ActionBar>

      <div>
        {isProcessing ? <ProcessingIndicator label="CONVERTING…" /> : null}

        {state === "success" && result ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm">Converted · {formatBytes(result.newSize)}</p>
            <p className="text-muted-foreground text-xs">
              {formatBytes(result.originalSize)} → {formatBytes(result.newSize)}
            </p>
            <p className="text-muted-foreground text-xs">Format: {targetFormat.toUpperCase()}</p>
            <p className="text-muted-foreground text-xs">Click Download to save.</p>
          </div>
        ) : null}

        {state === "error" ? <ErrorPanel message={error ?? "Unknown error"} /> : null}

        {state === "idle" && !file ? (
          <p className="text-muted-foreground py-8 text-center text-xs">
            Add an image to convert it.
          </p>
        ) : null}
      </div>
    </div>
  );
}
