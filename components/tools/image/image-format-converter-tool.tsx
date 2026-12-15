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
      reject(new Error("We couldn't open that image. Try another file."));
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
  const [resultURL, setResultURL] = useState<string | null>(null);

  const { state, result, error, run, reset } = useToolState<ConvertResult>();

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
      if (!ctx) throw new Error("This browser can't convert images. Try another browser.");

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
          throw new Error("This browser can't save WebP. Try PNG or JPEG instead.");
        }
        throw new Error("This browser can't save that format. Try PNG instead.");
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
    toast.success(`Downloaded as ${result.filename}`);
  };

  const handleReset = () => {
    setFile(null);
    setDimensions(null);
    reset();
    toast.success("Cleared");
  };

  const showQuality = targetFormat === "jpeg" || targetFormat === "webp";
  const sameFormat = originalExt === targetFormat;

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

        {file ? (
          <div className="border-line bg-background mt-3 flex items-center gap-3 rounded-md border p-3">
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
          <div className="mt-4 flex flex-col gap-4">
            <div>
              <p className="mb-2 text-xs font-medium">Save as</p>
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
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleConvert}
          disabled={!file || isProcessing}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-50"
        >
          Convert to {formatLabel(targetFormat)}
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
        emptyIcon="⇄"
        emptyTitle="Your converted image will appear here"
        emptyHint="Upload an image, pick a format, then click Convert"
        errorMessage={error ?? "Unknown error"}
        processingLabel="Converting…"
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
            <p className="text-sm">Converted · {formatBytes(result.newSize)}</p>
            <p className="text-muted-foreground text-xs">
              {formatBytes(result.originalSize)} → {formatBytes(result.newSize)}
            </p>
            <p className="text-muted-foreground text-xs">Format: {targetFormat.toUpperCase()}</p>
            {resultURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={resultURL}
                alt="Converted preview"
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
