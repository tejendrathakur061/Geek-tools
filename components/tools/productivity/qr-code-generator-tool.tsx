"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { ActionBar } from "@/components/tools/shared/action-bar";
import { ErrorPanel } from "@/components/tools/shared/error-panel";
import { OutputEmpty } from "@/components/tools/shared/output-empty";
import { ProcessingIndicator } from "@/components/tools/shared/processing-indicator";
import { TextareaInput } from "@/components/tools/shared/textarea-input";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { downloadBlob } from "@/lib/utils/download";

type QrResult = { dataURL: string; svg: string };

async function generate(
  text: string,
  options: {
    size: number;
    errorCorrection: "L" | "M" | "Q" | "H";
    fgColor: string;
    bgColor: string;
  },
): Promise<QrResult> {
  if (!text.trim()) throw new Error("Enter some text or a URL");

  const dataURL = await QRCode.toDataURL(text, {
    width: options.size,
    errorCorrectionLevel: options.errorCorrection,
    color: { dark: options.fgColor, light: options.bgColor },
    margin: 2,
  });

  const svg = await QRCode.toString(text, {
    type: "svg",
    width: options.size,
    errorCorrectionLevel: options.errorCorrection,
    color: { dark: options.fgColor, light: options.bgColor },
    margin: 2,
  });

  return { dataURL, svg };
}

const PRESETS = [
  { label: "URL", value: "https://example.com" },
  { label: "WiFi", value: "WIFI:T:WPA;S:NetworkName;P:Password;;" },
  { label: "Email", value: "mailto:hello@example.com?subject=Hello" },
  { label: "Plain text", value: "Hello, world!" },
];

export function QrCodeGeneratorTool() {
  const [text, setText] = useState("");
  const [size, setSize] = useState(300);
  const [errorCorrection, setErrorCorrection] = useState<"L" | "M" | "Q" | "H">("M");
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");

  const { state, result, error, run, reset } = useToolState<QrResult>();

  const isProcessing = state === "processing";
  const data = result;

  useEffect(() => {
    if (!text.trim()) {
      reset();
      return;
    }
    const timer = setTimeout(() => {
      run(() => generate(text, { size, errorCorrection, fgColor, bgColor }));
    }, 150);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, size, errorCorrection, fgColor, bgColor]);

  const handleTextChange = (value: string) => {
    if (value.length > 2000) {
      toast.warning("Text is very long — QR may fail or become dense");
    }
    setText(value);
  };

  const handleDownloadPng = async () => {
    if (!data) return;
    try {
      const res = await fetch(data.dataURL);
      const blob = await res.blob();
      downloadBlob(blob, "qr-code.png");
      toast.success("Downloaded");
    } catch {
      toast.error("Download failed");
    }
  };

  const handleDownloadSvg = () => {
    if (!data) return;
    downloadBlob(new Blob([data.svg], { type: "image/svg+xml" }), "qr-code.svg");
    toast.success("Downloaded");
  };

  const handleReset = () => {
    setText("");
    setSize(300);
    setErrorCorrection("M");
    setFgColor("#000000");
    setBgColor("#ffffff");
    reset();
    toast.success("Reset");
  };

  return (
    <div className="flex flex-col gap-4">
      <TextareaInput
        value={text}
        onChange={handleTextChange}
        placeholder="Enter text, URL, or any data to encode…"
        mono={false}
        minRows={3}
        label="Content"
      />

      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => setText(preset.value)}
            className="border-line bg-card text-muted-foreground hover:text-foreground rounded-md border px-2.5 py-1 text-xs transition-colors"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <p className="text-muted-foreground text-xs">{text.length} characters</p>

      <div className="border-line bg-card grid grid-cols-1 gap-4 rounded-md border p-4 md:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">Size: {size}px</span>
          <input
            type="range"
            min={128}
            max={1024}
            step={32}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="w-full"
          />
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">Error correction</span>
          <div className="flex gap-2">
            {(["L", "M", "Q", "H"] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setErrorCorrection(level)}
                className={`h-8 flex-1 rounded-md border text-xs transition-colors ${
                  errorCorrection === level
                    ? "border-line-strong bg-secondary text-foreground"
                    : "border-line bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {level}
              </button>
            ))}
          </div>
          <p className="text-muted-foreground text-[10px]">
            Higher = more resilient to damage but less data capacity.
          </p>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">Foreground</span>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="border-line bg-card h-9 w-12 rounded-md border"
            />
            <span className="font-mono text-xs">{fgColor}</span>
          </div>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">Background</span>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="border-line bg-card h-9 w-12 rounded-md border"
            />
            <span className="font-mono text-xs">{bgColor}</span>
          </div>
        </label>
      </div>

      <div className="flex flex-col items-center gap-4 py-8">
        {isProcessing ? <ProcessingIndicator label="Generating…" /> : null}

        {state === "error" ? <ErrorPanel message={error ?? "Unknown error"} /> : null}

        {state === "success" && data ? (
          <>
            <div className="border-line bg-card rounded-md border p-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.dataURL}
                alt="QR code preview"
                width={size}
                height={size}
                className="block"
                style={{ imageRendering: "pixelated" }}
              />
            </div>
            <p className="text-muted-foreground font-mono text-xs">
              {size}×{size}px · EC level {errorCorrection}
            </p>
          </>
        ) : null}

        {state === "idle" && !text.trim() ? (
          <OutputEmpty
            message="QR code preview will appear here."
            hint="Enter content above to generate."
          />
        ) : null}
      </div>

      <ActionBar
        onDownload={data ? handleDownloadPng : undefined}
        onReset={handleReset}
        downloadDisabled={!data}
        downloadLabel="Download PNG"
      >
        <button
          type="button"
          onClick={handleDownloadSvg}
          disabled={!data}
          className="border-line bg-card text-foreground hover:bg-secondary h-8 rounded-md border px-3 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          Download SVG
        </button>
      </ActionBar>
    </div>
  );
}
