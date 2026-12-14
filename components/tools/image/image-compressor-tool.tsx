"use client";

import { ImageIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import imageCompression from "browser-image-compression";
import { ActionBar } from "@/components/tools/shared/action-bar";
import { ErrorPanel } from "@/components/tools/shared/error-panel";
import { FileDropzone } from "@/components/tools/shared/file-dropzone";
import { ProcessingIndicator } from "@/components/tools/shared/processing-indicator";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { downloadBlob } from "@/lib/utils/download";
import { formatBytes } from "@/lib/utils/format";
import {
  getImageDimensions,
  getImageExtensionFromMime,
  validateImageFiles,
} from "@/lib/utils/image-validate";

type CompressResult = {
  blob: Blob;
  filename: string;
  originalSize: number;
  newSize: number;
  reductionPct: number;
};

const LARGE_IMAGE_BYTES = 10 * 1024 * 1024;
const formats = ["auto", "jpeg", "png", "webp"] as const;
type Format = (typeof formats)[number];

const segmentedClass = (active: boolean) =>
  `h-8 rounded-md border px-3 text-xs transition-colors ${
    active
      ? "border-line-strong bg-secondary text-foreground"
      : "border-line bg-card text-muted-foreground hover:text-foreground"
  }`;

export function ImageCompressorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [quality, setQuality] = useState(0.8);
  const [maxWidth, setMaxWidth] = useState<number | "">(1920);
  const [maxHeight, setMaxHeight] = useState<number | "">(1920);
  const [format, setFormat] = useState<Format>("auto");

  const { state, result, error, run, reset } = useToolState<CompressResult>();

  const isProcessing = state === "processing";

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

    if (selected.size > LARGE_IMAGE_BYTES) {
      toast.warning("Large image — compression may be slow");
    }
  };

  const handleCompress = async () => {
    if (!file) return;

    const source = file;

    await run(async () => {
      const options = {
        maxSizeMB: 10,
        maxWidthOrHeight: Math.max(Number(maxWidth) || 1920, Number(maxHeight) || 1920),
        useWebWorker: true,
        initialQuality: quality,
        fileType: format === "auto" ? undefined : `image/${format === "jpeg" ? "jpeg" : format}`,
        alwaysKeepResolution: false,
      };

      const compressedFile = await imageCompression(source, options);
      const blob = new Blob([await compressedFile.arrayBuffer()], {
        type: compressedFile.type,
      });
      const reductionPct = Math.round((1 - blob.size / source.size) * 100);
      const ext = getImageExtensionFromMime(blob.type);
      const baseName = source.name.replace(/\.[^.]+$/, "");

      return {
        blob,
        filename: `${baseName}-compressed.${ext}`,
        originalSize: source.size,
        newSize: blob.size,
        reductionPct,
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
                ? `${dimensions.width} × ${dimensions.height} · ${formatBytes(file.size)}`
                : formatBytes(file.size)}
            </p>
          </div>
        </div>
      ) : null}

      {file ? (
        <div className="border-line bg-card flex flex-col gap-4 rounded-md border p-4">
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium" htmlFor="quality">
                Quality: {quality.toFixed(1)}
              </label>
            </div>
            <input
              id="quality"
              type="range"
              min={0.1}
              max={1.0}
              step={0.1}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="mt-2 w-full"
              disabled={isProcessing}
            />
            <p className="text-muted-foreground mt-1 text-xs">
              Lower quality = smaller file. 0.8 is a good default.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium">Max width (px)</span>
              <input
                type="number"
                value={maxWidth}
                onChange={(e) => setMaxWidth(e.target.value === "" ? "" : Number(e.target.value))}
                className="border-line bg-card text-foreground focus:border-line-strong h-9 rounded-md border px-3 text-sm transition-colors outline-none"
                disabled={isProcessing}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium">Max height (px)</span>
              <input
                type="number"
                value={maxHeight}
                onChange={(e) => setMaxHeight(e.target.value === "" ? "" : Number(e.target.value))}
                className="border-line bg-card text-foreground focus:border-line-strong h-9 rounded-md border px-3 text-sm transition-colors outline-none"
                disabled={isProcessing}
              />
            </label>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium">Format</p>
            <div className="flex flex-wrap gap-2">
              {formats.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFormat(f)}
                  disabled={isProcessing}
                  className={segmentedClass(format === f)}
                >
                  {f === "auto" ? "Auto" : f.toUpperCase()}
                </button>
              ))}
            </div>
            <p className="text-muted-foreground mt-2 text-xs">
              {format === "auto"
                ? "Keeps original format."
                : `Output will be ${format.toUpperCase()}.`}
            </p>
          </div>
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
            {result.reductionPct <= 0 ? (
              <p className="text-muted-foreground text-xs">
                Output is not smaller than input. Try lower quality.
              </p>
            ) : null}
            <p className="text-muted-foreground text-xs">Click Download to save.</p>
          </div>
        ) : null}

        {state === "error" ? <ErrorPanel message={error ?? "Unknown error"} /> : null}

        {state === "idle" && !file ? (
          <p className="text-muted-foreground py-8 text-center text-xs">
            Add an image to compress it.
          </p>
        ) : null}
      </div>
    </div>
  );
}
