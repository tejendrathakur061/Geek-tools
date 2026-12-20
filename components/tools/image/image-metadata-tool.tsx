"use client";

import { Download, ImageIcon, Info, MapPin } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { FileDropzone } from "@/components/tools/shared/file-dropzone";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { downloadBlob } from "@/lib/utils/download";
import { formatBytes } from "@/lib/utils/format";
import { getImageExtensionFromMime, validateImageFiles } from "@/lib/utils/image-validate";

type MetadataResult = {
  blob: Blob;
  filename: string;
  originalSize: number;
  newSize: number;
};

const COMMON_FIELDS = [
  "Make",
  "Model",
  "DateTimeOriginal",
  "ExposureTime",
  "FNumber",
  "ISO",
  "FocalLength",
  "LensModel",
  "Orientation",
  "Software",
];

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

function isByteArray(value: unknown): boolean {
  return (
    value instanceof Uint8Array ||
    value instanceof ArrayBuffer ||
    (Array.isArray(value) && value.length > 0 && typeof value[0] === "number" && value.length > 32)
  );
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (value instanceof Date) return value.toLocaleString();
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (isByteArray(value)) return "[binary data]";
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

const segmentedClass = (active: boolean) =>
  `h-8 rounded-md border px-3 text-xs transition-colors ${
    active
      ? "border-line-strong bg-secondary text-foreground"
      : "border-line bg-card text-muted-foreground hover:text-foreground"
  }`;

export function ImageMetadataTool() {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<"view" | "remove">("view");
  const [metadata, setMetadata] = useState<Record<string, unknown> | null>(null);
  const [hasMetadata, setHasMetadata] = useState(false);
  const [parsing, setParsing] = useState(false);

  const { state, result, error, run, reset } = useToolState<MetadataResult>();

  const isProcessing = state === "processing";

  const hasGps =
    metadata !== null &&
    (typeof metadata.latitude === "number" || typeof metadata.longitude === "number");

  const handleFiles = async (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;

    const { valid, rejected } = await validateImageFiles([selected]);
    if (valid.length === 0) {
      toast.error(rejected[0]?.reason ?? "Not a supported image");
      setFile(null);
      setMetadata(null);
      setHasMetadata(false);
      return;
    }

    setFile(selected);
    setMetadata(null);
    setHasMetadata(false);
    setMode("view");
    reset();
    setParsing(true);

    try {
      const { default: exifr } = await import("exifr");
      const parsed = await exifr.parse(selected, {
        gps: true,
        exif: true,
        icc: false,
        iptc: false,
        xmp: false,
        tiff: true,
      });
      if (parsed && typeof parsed === "object" && Object.keys(parsed).length > 0) {
        setMetadata(parsed as Record<string, unknown>);
        setHasMetadata(true);
      } else {
        setMetadata(null);
        setHasMetadata(false);
      }
    } catch {
      setMetadata(null);
      setHasMetadata(false);
    } finally {
      setParsing(false);
    }
  };

  const handleStrip = async () => {
    if (!file) return;

    const source = file;

    await run(async () => {
      const img = await loadImage(source);
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("This browser can't edit images. Try another browser.");

      if (source.type === "image/jpeg" || source.type === "image/jpg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);

      const mime =
        source.type === "image/jpeg" || source.type === "image/jpg"
          ? "image/jpeg"
          : source.type || "image/png";
      const blob = await canvasToBlob(canvas, mime, 0.95);
      canvas.width = 0;
      canvas.height = 0;

      const ext = getImageExtensionFromMime(blob.type);
      const baseName = source.name.replace(/\.[^.]+$/, "");

      return {
        blob,
        filename: `${baseName}-clean.${ext}`,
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
    setMetadata(null);
    setHasMetadata(false);
    setMode("view");
    reset();
    toast.success("Cleared");
  };

  // Build grouped entries
  const commonEntries: [string, unknown][] = [];
  const gpsEntries: [string, unknown][] = [];
  const otherEntries: [string, unknown][] = [];

  if (metadata) {
    for (const [key, value] of Object.entries(metadata)) {
      if (isByteArray(value)) continue;
      if (key === "latitude" || key === "longitude") {
        gpsEntries.push([key, value]);
      } else if (COMMON_FIELDS.includes(key)) {
        commonEntries.push([key, value]);
      } else {
        otherEntries.push([key, value]);
      }
    }
  }

  const totalFields = commonEntries.length + gpsEntries.length + otherEntries.length;

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors disabled:opacity-50";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="IMAGE">
        <FileDropzone
          accept="image/png,image/jpeg,image/jpg,image/webp,.png,.jpg,.jpeg,.webp"
          multiple={false}
          maxSizeMB={20}
          onFiles={handleFiles}
          label="Drop an image here or click to browse"
          hint="PNG, JPEG, or WebP up to 20MB. We read camera details and location data — nothing is uploaded."
          disabled={isProcessing || parsing}
        />

        {file ? (
          <div className="border-line bg-background mt-3 flex items-center gap-3 rounded-md border p-3">
            <ImageIcon className="text-muted-foreground h-4 w-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">{file.name}</p>
              <p className="text-muted-foreground font-mono text-xs">
                {formatBytes(file.size)} · {file.type || "image"}
              </p>
            </div>
            {hasGps ? (
              <span className="text-muted-foreground flex items-center gap-1 text-xs">
                <MapPin className="h-3.5 w-3.5" />
                Location data
              </span>
            ) : null}
          </div>
        ) : null}

        {file && !parsing && !hasMetadata ? (
          <div className="border-line bg-background text-muted-foreground mt-3 flex items-center gap-2 rounded-md border p-3 text-xs">
            <Info className="h-3.5 w-3.5 shrink-0" />
            <span>No EXIF metadata found in this image.</span>
          </div>
        ) : null}

        {file ? (
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => setMode("view")}
              disabled={isProcessing}
              className={segmentedClass(mode === "view")}
            >
              View metadata
            </button>
            <button
              type="button"
              onClick={() => setMode("remove")}
              disabled={isProcessing}
              className={segmentedClass(mode === "remove")}
            >
              Remove metadata
            </button>
          </div>
        ) : null}

        {file && mode === "remove" ? (
          <div className="text-muted-foreground mt-3 flex flex-col gap-2 text-xs">
            <p>
              This creates a clean copy with all metadata removed. The image content stays
              identical.
            </p>
            <p>
              EXIF, XMP, IPTC, GPS coordinates, thumbnails, and any embedded comments are stripped.
            </p>
          </div>
        ) : null}
      </InputPanel>

      {file && mode === "remove" ? (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleStrip}
            disabled={!file || isProcessing}
            className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-50"
          >
            Remove metadata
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
      ) : null}

      <OutputPanel
        state={!file ? "idle" : mode === "view" ? (parsing ? "processing" : "success") : state}
        status="READY"
        emptyIcon="▤"
        emptyTitle="Image details will appear here"
        emptyHint="Upload an image to see its hidden details"
        errorMessage={error ?? "Unknown error"}
        processingLabel={mode === "view" ? "Reading metadata…" : "Stripping…"}
        action={
          <div className="flex items-center gap-1">
            {mode === "remove" ? (
              <button type="button" onClick={handleDownload} className={ghostButton}>
                <Download className="h-3 w-3" />
                Download
              </button>
            ) : null}
            <button type="button" onClick={handleReset} className={ghostButton}>
              Reset
            </button>
          </div>
        }
      >
        {file && mode === "view" ? (
          hasMetadata && metadata ? (
            <div className="border-line bg-background flex flex-col gap-3 rounded-md border p-4">
              <p className="text-xs font-medium">
                {totalFields} metadata field{totalFields === 1 ? "" : "s"} found
              </p>

              {commonEntries.length > 0 ? (
                <div>
                  <p className="text-muted-foreground mb-1 text-xs font-medium">Common</p>
                  <div className="divide-line divide-y">
                    {commonEntries.map(([key, value]) => (
                      <div
                        key={key}
                        className="flex items-start justify-between gap-3 py-1.5 text-xs"
                      >
                        <span className="text-muted-foreground">{key}</span>
                        <span className="text-foreground text-right font-mono">
                          {formatValue(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {gpsEntries.length > 0 ? (
                <div>
                  <p className="text-muted-foreground mb-1 flex items-center gap-1 text-xs font-medium">
                    <MapPin className="h-3.5 w-3.5" />
                    Location
                  </p>
                  <div className="divide-line divide-y">
                    {gpsEntries.map(([key, value]) => (
                      <div
                        key={key}
                        className="flex items-start justify-between gap-3 py-1.5 text-xs"
                      >
                        <span className="text-muted-foreground">{key}</span>
                        <span className="text-foreground text-right font-mono">
                          {formatValue(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {otherEntries.length > 0 ? (
                <div>
                  <p className="text-muted-foreground mb-1 text-xs font-medium">Other</p>
                  <div className="divide-line divide-y">
                    {otherEntries.map(([key, value]) => (
                      <div
                        key={key}
                        className="flex items-start justify-between gap-3 py-1.5 text-xs"
                      >
                        <span className="text-muted-foreground">{key}</span>
                        <span className="text-foreground text-right font-mono break-all whitespace-pre-wrap">
                          {formatValue(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="py-6 text-center">
              <p className="text-sm font-medium">No EXIF metadata</p>
              <p className="text-muted-foreground mt-1 text-xs">
                This image has no metadata to view. You can still strip any embedded data by
                switching to Remove metadata.
              </p>
            </div>
          )
        ) : null}

        {file && mode === "remove" && result ? (
          <div className="flex flex-col gap-1">
            <p className="text-sm">Clean copy ready · {formatBytes(result.newSize)}</p>
            <p className="text-muted-foreground text-xs">
              Metadata stripped. Click Download above to save.
            </p>
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
