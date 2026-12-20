"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Download } from "lucide-react";
import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
import { TextareaInput } from "@/components/tools/shared/textarea-input";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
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
  if (!text.trim()) throw new Error("Type something to encode, then try again.");

  const { default: QRCode } = await import("qrcode");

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
  const [text, setText] = useState("https://geektools.vercel.app");
  const [size, setSize] = useState(300);
  const [errorCorrection, setErrorCorrection] = useState<"L" | "M" | "Q" | "H">("M");
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");

  const { state, result, error, run, reset } = useToolState<QrResult>();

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
      toast.success("Downloaded as qr-code.png");
    } catch {
      toast.error("Download failed. Try again.");
    }
  };

  const handleDownloadSvg = () => {
    if (!data) return;
    downloadBlob(new Blob([data.svg], { type: "image/svg+xml" }), "qr-code.svg");
    toast.success("Downloaded as qr-code.svg");
  };

  const handleReset = () => {
    setText("");
    setSize(300);
    setErrorCorrection("M");
    setFgColor("#000000");
    setBgColor("#ffffff");
    reset();
    toast.success("Cleared");
  };

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors disabled:opacity-50";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="QR"
        action={<TryExample onLoad={() => setText("https://geektools.app")} />}
      >
        <TextareaInput
          value={text}
          onChange={handleTextChange}
          placeholder="Type or paste a link, text, or any data to encode…"
          hint="The QR code updates as you type."
          mono={false}
          minRows={3}
          label="Text or link to encode"
          id="qr-content"
        />

        <p className="text-muted-foreground mt-2 font-mono text-[10px]">{text.length} characters</p>

        <div className="mt-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Size: {size}px</span>
            <span className="text-muted-foreground text-xs">
              Bigger codes are easier to scan from far away.
            </span>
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
        </div>

        <div className="mt-3">
          <AdvancedOptions label="More options">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium">Quick presets</span>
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
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium">Damage protection</span>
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
                  Higher levels still scan when partly damaged, but hold less data.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium">Code color</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      aria-label="Code color"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="border-line bg-card h-9 w-12 rounded-md border"
                    />
                    <span className="font-mono text-xs">{fgColor}</span>
                  </div>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium">Background color</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      aria-label="Background color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="border-line bg-card h-9 w-12 rounded-md border"
                    />
                    <span className="font-mono text-xs">{bgColor}</span>
                  </div>
                </label>
              </div>
            </div>
          </AdvancedOptions>
        </div>
      </InputPanel>

      <OutputPanel
        state={state}
        status="READY"
        emptyIcon="▦"
        emptyTitle="Your QR code will appear here"
        emptyHint="Type a link or text above to make one"
        errorMessage={error ?? "Unknown error"}
        processingLabel="Generating…"
        action={
          <div className="flex items-center gap-1">
            <button type="button" onClick={handleDownloadPng} className={ghostButton}>
              <Download className="h-3 w-3" />
              PNG
            </button>
            <button type="button" onClick={handleDownloadSvg} className={ghostButton}>
              <Download className="h-3 w-3" />
              SVG
            </button>
            <button type="button" onClick={handleReset} className={ghostButton}>
              Reset
            </button>
          </div>
        }
      >
        {data ? (
          <div className="flex flex-col items-center gap-4">
            <div className="border-line rounded-md border bg-white p-6 dark:bg-[#0f172a]">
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
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
