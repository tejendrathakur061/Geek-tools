"use client";

import { Download, ImageIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
import { FileDropzone } from "@/components/tools/shared/file-dropzone";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { downloadBlob } from "@/lib/utils/download";
import { formatBytes } from "@/lib/utils/format";
import { validateImageFiles } from "@/lib/utils/image-validate";

const SIZES = [16, 32, 48, 96, 180, 192, 512];

type FaviconResult = {
  blob: Blob;
  filename: string;
  fileCount: number;
  files: Array<{ name: string; size: number }>;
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
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [bgColorEnabled, setBgColorEnabled] = useState(false);
  const [bgColor, setBgColor] = useState<string>("transparent");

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

    const url = URL.createObjectURL(selected);
    const img = await loadImage(selected);
    setFile(selected);
    setImageURL(url);
    setDimensions({ width: img.width, height: img.height });
    reset();
  };

  const handleGenerate = async () => {
    if (!file) return;

    const source = file;

    await run(async () => {
      const { default: JSZip } = await import("jszip");
      const img = await loadImage(source);
      const zip = new JSZip();
      const files: Array<{ name: string; size: number }> = [];
      const pngBuffers: Uint8Array[] = [];

      for (const size of SIZES) {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("This browser can't make icons. Try another browser.");
        if (bgColorEnabled && bgColor && bgColor !== "transparent") {
          ctx.fillStyle = bgColor;
          ctx.fillRect(0, 0, size, size);
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
        const blob = await canvasToBlob(canvas, "image/png");
        const buffer = new Uint8Array(await blob.arrayBuffer());
        pngBuffers.push(buffer);
        const name = `favicon-${size}x${size}.png`;
        zip.file(name, buffer);
        files.push({ name, size: buffer.byteLength });
        canvas.width = 0;
        canvas.height = 0;
      }

      // apple-touch-icon naming (180px is index 4)
      zip.file("apple-touch-icon.png", pngBuffers[4]);
      files.push({ name: "apple-touch-icon.png", size: pngBuffers[4].byteLength });

      // Generate ICO from 16+32+48 (indices 0,1,2) by embedding PNGs
      const icoEntries = [pngBuffers[0], pngBuffers[1], pngBuffers[2]];
      const icoSizes = [16, 32, 48];
      const headerSize = 6 + icoEntries.length * 16;
      let offset = headerSize;
      const offsets: number[] = [];
      for (const buf of icoEntries) {
        offsets.push(offset);
        offset += buf.byteLength;
      }
      const totalSize = offset;
      const icoBuffer = new Uint8Array(totalSize);
      const icoView = new DataView(icoBuffer.buffer);
      // Header
      icoView.setUint16(0, 0, true); // reserved
      icoView.setUint16(2, 1, true); // type: icon
      icoView.setUint16(4, icoEntries.length, true); // count
      // Directory entries
      for (let i = 0; i < icoEntries.length; i++) {
        const entryOffset = 6 + i * 16;
        const size = icoSizes[i];
        icoBuffer[entryOffset] = size === 256 ? 0 : size; // width
        icoBuffer[entryOffset + 1] = size === 256 ? 0 : size; // height
        icoBuffer[entryOffset + 2] = 0; // color count
        icoBuffer[entryOffset + 3] = 0; // reserved
        icoView.setUint16(entryOffset + 4, 1, true); // planes
        icoView.setUint16(entryOffset + 6, 32, true); // bit count
        icoView.setUint32(entryOffset + 8, icoEntries[i].byteLength, true); // size in bytes
        icoView.setUint32(entryOffset + 12, offsets[i], true); // offset
      }
      // Image data
      for (let i = 0; i < icoEntries.length; i++) {
        icoBuffer.set(icoEntries[i], offsets[i]);
      }
      zip.file("favicon.ico", icoBuffer);
      files.push({ name: "favicon.ico", size: icoBuffer.byteLength });

      const htmlSnippet = `<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">`;
      zip.file("html-snippet.txt", htmlSnippet);
      files.push({ name: "html-snippet.txt", size: htmlSnippet.length });

      const manifestSnippet = JSON.stringify(
        {
          icons: [
            { src: "/favicon-192x192.png", sizes: "192x192", type: "image/png" },
            { src: "/favicon-512x512.png", sizes: "512x512", type: "image/png" },
          ],
        },
        null,
        2,
      );
      zip.file("manifest-snippet.json", manifestSnippet);
      files.push({ name: "manifest-snippet.json", size: manifestSnippet.length });

      const readme = `# Favicons generated by GeekTools\n\nCopy the files to your site's public/ folder.\n\n1. Add the HTML snippet to your <head>\n2. Add the manifest snippet to your site.webmanifest\n3. Done\n`;
      zip.file("README.md", readme);

      const blob = await zip.generateAsync({ type: "blob" });
      const baseName = file.name.replace(/\.[^.]+$/, "");
      return { blob, filename: `${baseName}-favicons.zip`, fileCount: files.length, files };
    });
  };

  const handleDownload = () => {
    if (!result) return;
    downloadBlob(result.blob, result.filename);
    toast.success(`Downloaded as ${result.filename}`);
  };

  const handleReset = () => {
    if (imageURL) URL.revokeObjectURL(imageURL);
    setFile(null);
    setImageURL(null);
    setDimensions(null);
    reset();
    toast.success("Cleared");
  };

  const isNotSquare = dimensions !== null && dimensions.width !== dimensions.height;

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="IMAGE">
        <FileDropzone
          accept="image/png,image/jpeg,image/jpg,image/webp,.png,.jpg,.jpeg,.webp"
          multiple={false}
          maxSizeMB={10}
          onFiles={handleFiles}
          label="Drop an image here or click to browse"
          hint="Square images work best. PNG, JPG, or WebP up to 10MB."
          disabled={isProcessing}
        />

        {file && imageURL ? (
          <div className="mt-3 flex flex-col gap-3">
            <div className="border-line bg-background flex items-center gap-3 rounded-md border p-3">
              <ImageIcon className="text-muted-foreground h-4 w-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{file.name}</p>
                <p className="text-muted-foreground font-mono text-xs">
                  {dimensions ? `${dimensions.width}×${dimensions.height} · ` : ""}
                  {formatBytes(file.size)}
                </p>
              </div>
            </div>
            <div className="border-line bg-background flex justify-center rounded-md border p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageURL} alt="Input preview" className="max-h-48 object-contain" />
            </div>
          </div>
        ) : null}

        {isNotSquare && dimensions ? (
          <p className="text-muted-foreground mt-3 text-xs">
            Your image is not square ({dimensions.width}×{dimensions.height}). It will be
            cropped/resized to square. For best results, upload a square image.
          </p>
        ) : null}

        <div className="mt-3">
          <AdvancedOptions label="More options">
            <div className="border-line bg-background flex flex-col gap-3 rounded-md border p-3">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={bgColorEnabled}
                  onChange={(e) => setBgColorEnabled(e.target.checked)}
                  disabled={isProcessing}
                />
                Add a background color
              </label>
              {bgColorEnabled ? (
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label="Background color"
                    value={bgColor === "transparent" ? "#ffffff" : bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    disabled={isProcessing}
                    className="border-line h-8 w-12 cursor-pointer rounded border"
                  />
                  <input
                    type="text"
                    aria-label="Background color code"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    disabled={isProcessing}
                    className="border-line bg-card h-8 rounded-md border px-2 font-mono text-xs"
                  />
                </div>
              ) : null}
              <p className="text-muted-foreground text-xs">
                Makes 16, 32, 48, 96, 180, 192, and 512px PNGs, plus favicon.ico, an HTML snippet,
                and a manifest snippet.
              </p>
            </div>
          </AdvancedOptions>
        </div>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleGenerate}
          disabled={!file || isProcessing}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-50"
        >
          Generate favicons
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
        emptyIcon="▪"
        emptyTitle="Your favicon files will appear here"
        emptyHint="Upload an image, then click Generate favicons"
        errorMessage={error ?? "Unknown error"}
        processingLabel="Generating…"
        action={
          <button
            type="button"
            onClick={handleDownload}
            className="text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors"
          >
            <Download className="h-3 w-3" />
            Download ZIP
          </button>
        }
      >
        {result ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm">
              {result.fileCount} files generated · {formatBytes(result.blob.size)}
            </p>
            <div className="flex flex-col gap-1 font-mono text-xs">
              {result.files.map((f) => (
                <p key={f.name} className="text-muted-foreground">
                  {f.name} · {formatBytes(f.size)}
                </p>
              ))}
            </div>
            <p className="text-muted-foreground text-xs">
              Extract the ZIP. Copy the files to your /public folder and paste the HTML snippet into
              your &lt;head&gt;.
            </p>
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
