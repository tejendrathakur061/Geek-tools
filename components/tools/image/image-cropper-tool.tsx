"use client";

import { useEffect, useState, type ComponentType } from "react";
import { Download, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import dynamic from "next/dynamic";
import type { CropperProps } from "react-easy-crop";
import "react-easy-crop/react-easy-crop.css";
import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
import { FileDropzone } from "@/components/tools/shared/file-dropzone";
import { StepHint } from "@/components/tools/shared/step-hint";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { downloadBlob } from "@/lib/utils/download";
import { formatBytes } from "@/lib/utils/format";
import { getImageExtensionFromMime, validateImageFiles } from "@/lib/utils/image-validate";

const Cropper = dynamic(() => import("react-easy-crop"), {
  ssr: false,
}) as unknown as ComponentType<Partial<CropperProps> & Pick<CropperProps, "crop" | "zoom">>;

type CropArea = { x: number; y: number; width: number; height: number };

type CropResult = {
  blob: Blob;
  filename: string;
  width: number;
  height: number;
};

const aspectOptions: { label: string; value: number | undefined }[] = [
  { label: "Free", value: undefined },
  { label: "1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "16:9", value: 16 / 9 },
  { label: "3:4", value: 3 / 4 },
  { label: "9:16", value: 9 / 16 },
];

const segmentedClass = (active: boolean) =>
  `rounded-md border px-2.5 py-1 text-xs transition-colors ${
    active
      ? "border-line-strong bg-secondary font-medium text-foreground"
      : "border-line bg-card text-muted-foreground hover:text-foreground"
  }`;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("We couldn't open that image. Try another file."));
    image.src = src;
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

export function ImageCropperTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imageURL, setImageURL] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState<number | undefined>(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<CropArea | null>(null);

  const [previewURL, setPreviewURL] = useState<string | null>(null);

  const { state, result, error, run, reset } = useToolState<CropResult>();

  const isProcessing = state === "processing";

  // Revoke object URLs on change/unmount
  useEffect(() => {
    return () => {
      if (imageURL) URL.revokeObjectURL(imageURL);
    };
  }, [imageURL]);

  useEffect(() => {
    return () => {
      if (previewURL) URL.revokeObjectURL(previewURL);
    };
  }, [previewURL]);

  const handleFiles = async (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;

    const { valid, rejected } = await validateImageFiles([selected]);
    if (valid.length === 0) {
      toast.error(rejected[0]?.reason ?? "Not a supported image");
      return;
    }

    // revoke previous
    if (imageURL) URL.revokeObjectURL(imageURL);

    const url = URL.createObjectURL(selected);
    setFile(selected);
    setImageURL(url);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setAspect(1);
    setCroppedAreaPixels(null);
    reset();
    if (previewURL) {
      URL.revokeObjectURL(previewURL);
      setPreviewURL(null);
    }
  };

  const handleAspectChange = (value: number | undefined) => {
    setAspect(value);
    setCrop({ x: 0, y: 0 });
  };

  const handleCrop = async () => {
    if (!file || !imageURL || !croppedAreaPixels) return;

    const sourceFile = file;
    const sourceURL = imageURL;
    const area = croppedAreaPixels;

    await run(async () => {
      const img = await loadImage(sourceURL);
      const canvas = document.createElement("canvas");
      canvas.width = area.width;
      canvas.height = area.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("This browser can't crop images. Try another browser.");
      ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, area.width, area.height);
      const blob = await canvasToBlob(canvas, sourceFile.type || "image/png", 0.92);
      canvas.width = 0;
      canvas.height = 0;

      const ext = getImageExtensionFromMime(blob.type);
      const baseName = sourceFile.name.replace(/\.[^.]+$/, "");

      return {
        blob,
        filename: `${baseName}-cropped.${ext}`,
        width: area.width,
        height: area.height,
      };
    });
  };

  // Create preview URL when result changes
  useEffect(() => {
    if (result?.blob) {
      if (previewURL) URL.revokeObjectURL(previewURL);
      const url = URL.createObjectURL(result.blob);
      setPreviewURL(url);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const handleDownload = () => {
    if (!result) return;
    downloadBlob(result.blob, result.filename);
    toast.success(`Downloaded as ${result.filename}`);
  };

  const handleReset = () => {
    if (imageURL) URL.revokeObjectURL(imageURL);
    if (previewURL) URL.revokeObjectURL(previewURL);
    setFile(null);
    setImageURL(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setAspect(1);
    setCroppedAreaPixels(null);
    setPreviewURL(null);
    reset();
    toast.success("Cleared");
  };

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="IMAGE">
        <StepHint step={1} total={3}>
          Upload an image to crop.
        </StepHint>
        <FileDropzone
          accept="image/png,image/jpeg,image/jpg,image/webp,.png,.jpg,.jpeg,.webp"
          multiple={false}
          maxSizeMB={20}
          onFiles={handleFiles}
          label="Drop an image here or click to browse"
          hint="PNG, JPEG, or WebP up to 20MB. Any image from your phone or computer works."
          disabled={isProcessing}
        />

        {file && imageURL ? (
          <div className="border-line bg-background mt-3 flex items-center gap-3 rounded-md border p-3">
            <ImageIcon className="text-muted-foreground h-4 w-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">{file.name}</p>
            </div>
          </div>
        ) : null}

        {imageURL ? (
          <div className="mt-4 flex flex-col gap-4">
            <StepHint step={2} total={3}>
              Drag the box to choose the part to keep. Use the slider to zoom.
            </StepHint>
            <div className="bg-secondary relative h-96 w-full overflow-hidden rounded-md">
              <Cropper
                image={imageURL}
                crop={crop}
                zoom={zoom}
                aspect={aspect}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, areaPixels) => setCroppedAreaPixels(areaPixels as CropArea)}
                showGrid
                restrictPosition
              />
            </div>

            <AdvancedOptions label="More options">
              <div className="flex flex-wrap gap-2">
                {aspectOptions.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleAspectChange(opt.value)}
                    disabled={isProcessing}
                    className={segmentedClass(
                      aspect === opt.value || (opt.value === undefined && aspect === undefined),
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </AdvancedOptions>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium" htmlFor="zoom">
                  Zoom
                </label>
                <span className="text-muted-foreground font-mono text-xs">{zoom.toFixed(2)}×</span>
              </div>
              <input
                id="zoom"
                type="range"
                min={1}
                max={3}
                step={0.01}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="mt-2 w-full"
                disabled={isProcessing}
              />
            </div>
          </div>
        ) : null}
      </InputPanel>

      <StepHint step={3} total={3}>
        Click Crop image, then download the result.
      </StepHint>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCrop}
          disabled={!file || !croppedAreaPixels || isProcessing}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-50"
        >
          Crop image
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
        emptyIcon="⊞"
        emptyTitle="Your cropped image will appear here"
        emptyHint="Upload an image, choose the area, then click Crop image"
        errorMessage={error ?? "Unknown error"}
        processingLabel="Cropping…"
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
              Cropped · {result.width} × {result.height} · {formatBytes(result.blob.size)}
            </p>
            {previewURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewURL}
                alt="Cropped preview"
                className="border-line mt-2 max-h-48 rounded-md border object-contain"
              />
            ) : null}
            <p className="text-muted-foreground text-xs">Click Download above to save.</p>
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
