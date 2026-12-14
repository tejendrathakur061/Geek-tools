"use client";

import { ImageIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import JSZip from "jszip";
import { ActionBar } from "@/components/tools/shared/action-bar";
import { ErrorPanel } from "@/components/tools/shared/error-panel";
import { FileDropzone } from "@/components/tools/shared/file-dropzone";
import { ProcessingIndicator } from "@/components/tools/shared/processing-indicator";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { downloadBlob } from "@/lib/utils/download";
import { formatBytes } from "@/lib/utils/format";
import { validateImageFiles } from "@/lib/utils/image-validate";

const SIZES = [16, 32, 48, 180, 192, 512];

type FaviconResult = {
  blob: Blob;
  filename: string;
};

type Preview = { size: number; url: string };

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

function canvasToBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Failed to create image blob"));
        return;
      }
      resolve(blob);
    }, type);
  });
}

export function FaviconGeneratorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imageURL, setImageURL] = useState<string | null>(null);
  const [previews, setPreviews] = useState<Preview[]>([]);

  const { state, result, error, run, reset } = useToolState<FaviconResult>();

  const isProcessing = state === "processing";

  const handleFiles = async (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;

    const { valid, rejected } = await validateImageFiles([selected]);
    if (valid.length === 0) {
      toast.error(rejected[0]?.reason ?? "Not a supported image");
      return;
    }

    if (imageURL) URL.revokeObjectURL(imageURL);
    previews.forEach((p) => URL.revokeObjectURL(p.url));

    const url = URL.createObjectURL(selected);
    setFile(selected);
    setImageURL(url);
    setPreviews([]);
    reset();
  };

  const handleGenerate = async () => {
    if (!file) return;

    const source = file;

    await run(async () => {
      const img = await loadImage(source);
      const zip = new JSZip();
      const newPreviews: Preview[] = [];

      for (const size of SIZES) {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas not supported");
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(img, 0, 0, size, size);
        const blob = await canvasToBlob(canvas, "image/png");
        canvas.width = 0;
        canvas.height = 0;
        zip.file(`favicon-${size}x${size}.png`, blob);
        newPreviews.push({ size, url: URL.createObjectURL(blob) });
      }

      previews.forEach((p) => URL.revokeObjectURL(p.url));
      setPreviews(newPreviews);

      const zipBlob = await zip.generateAsync({ type: "blob" });
      return { blob: zipBlob, filename: "favicons.zip" };
    });
  };

  const handleDownload = () => {
    if (!result) return;
    downloadBlob(result.blob, result.filename);
    toast.success("Downloaded");
  };

  const handleReset = () => {
    if (imageURL) URL.revokeObjectURL(imageURL);
    previews.forEach((p) => URL.revokeObjectURL(p.url));
    setFile(null);
    setImageURL(null);
    setPreviews([]);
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

      {file && imageURL ? (
        <div className="border-line bg-card flex items-center gap-3 rounded-md border p-3">
          <ImageIcon className="text-muted-foreground h-4 w-4 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm">{file.name}</p>
            <p className="text-muted-foreground font-mono text-xs">{formatBytes(file.size)}</p>
          </div>
        </div>
      ) : null}

      {imageURL ? (
        <div className="border-line bg-card flex items-center justify-center rounded-md border p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageURL} alt="Source" className="max-h-40 object-contain" />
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
          onClick={handleGenerate}
          disabled={!file || isProcessing}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-8 rounded-md px-3 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          Generate favicons
        </button>
      </ActionBar>

      <div>
        {isProcessing ? <ProcessingIndicator label="GENERATING…" /> : null}

        {state === "success" && result ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm">
              Favicons ready · {SIZES.length} sizes · {formatBytes(result.blob.size)}
            </p>
            {previews.length > 0 ? (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                {previews.map((p) => (
                  <div
                    key={p.size}
                    className="border-line bg-card flex flex-col items-center gap-1 rounded-md border p-2"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.url}
                      alt={`${p.size}x${p.size}`}
                      style={{ width: Math.min(p.size, 64), height: Math.min(p.size, 64) }}
                      className="object-contain"
                    />
                    <span className="text-muted-foreground font-mono text-xs">
                      {p.size}×{p.size}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
            <p className="text-muted-foreground text-xs">Click Download to save the ZIP.</p>
          </div>
        ) : null}

        {state === "error" ? <ErrorPanel message={error ?? "Unknown error"} /> : null}

        {state === "idle" && !file ? (
          <p className="text-muted-foreground py-8 text-center text-xs">
            Add an image to generate favicons.
          </p>
        ) : null}
      </div>
    </div>
  );
}
