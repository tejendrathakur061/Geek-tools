"use client";

import { Download, ImageIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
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
  const [resultURL, setResultURL] = useState<string | null>(null);

  const { state, result, error, run, reset } = useToolState<CompressResult>();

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
      const { default: imageCompression } = await import("browser-image-compression");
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
          onFiles={handleFiles}
          label="Drop an image here or click to browse"
          hint="PNG, JPEG, or WebP up to 20MB. Any image from your phone or computer works."
          disabled={isProcessing}
        />

        {file ? (
          <div className="border-line bg-card mt-3 flex items-center gap-3 rounded-md border p-3">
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
          <div className="border-line bg-card mt-3 flex flex-col gap-4 rounded-md border p-4">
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
                Lower quality makes a smaller file. 0.8 is a good default.
              </p>
            </div>

            <AdvancedOptions label="More options">
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium">Largest width (px)</span>
                    <span className="text-muted-foreground text-xs">
                      The image will not be wider than this.
                    </span>
                    <input
                      type="number"
                      value={maxWidth}
                      onChange={(e) =>
                        setMaxWidth(e.target.value === "" ? "" : Number(e.target.value))
                      }
                      className="border-line bg-card text-foreground focus:border-line-strong h-9 rounded-md border px-3 text-sm transition-colors outline-none"
                      disabled={isProcessing}
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium">Largest height (px)</span>
                    <span className="text-muted-foreground text-xs">
                      The image will not be taller than this.
                    </span>
                    <input
                      type="number"
                      value={maxHeight}
                      onChange={(e) =>
                        setMaxHeight(e.target.value === "" ? "" : Number(e.target.value))
                      }
                      className="border-line bg-card text-foreground focus:border-line-strong h-9 rounded-md border px-3 text-sm transition-colors outline-none"
                      disabled={isProcessing}
                    />
                  </label>
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium">Save as</p>
                  <div className="flex flex-wrap gap-2">
                    {formats.map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFormat(f)}
                        disabled={isProcessing}
                        className={segmentedClass(format === f)}
                      >
                        {f === "auto" ? "Keep original" : f.toUpperCase()}
                      </button>
                    ))}
                  </div>
                  <p className="text-muted-foreground mt-2 text-xs">
                    {format === "auto"
                      ? "Keeps the original format."
                      : `The output will be ${format.toUpperCase()}.`}
                  </p>
                </div>
              </div>
            </AdvancedOptions>
          </div>
        ) : null}
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCompress}
          disabled={!file || isProcessing}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-50"
        >
          Compress image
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
        emptyTitle="Compressed image will appear here"
        emptyHint="Upload an image, then click Compress"
        errorMessage={error ?? "Unknown error"}
        processingLabel="Compressing…"
        action={
          <button
            type="button"
            onClick={handleDownload}
            disabled={!result}
            className="text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors disabled:opacity-50"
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
            {result.reductionPct <= 0 ? (
              <p className="text-muted-foreground text-xs">
                The output is not smaller. Try a lower quality.
              </p>
            ) : null}
            {resultURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={resultURL}
                alt="Compressed preview"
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
