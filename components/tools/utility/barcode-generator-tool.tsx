"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Download } from "lucide-react";
import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";

type Format = "CODE128" | "EAN13" | "UPC" | "CODE39";

const FORMAT_OPTIONS: { value: Format; label: string }[] = [
  { value: "CODE128", label: "Code128" },
  { value: "EAN13", label: "EAN-13" },
  { value: "UPC", label: "UPC-A" },
  { value: "CODE39", label: "Code39" },
];

const PLACEHOLDERS: Record<Format, string> = {
  CODE128: "Any text or number",
  EAN13: "123456789012",
  UPC: "123456789012",
  CODE39: "ABC-123",
};

function validate(text: string, format: Format): string | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  if (format === "EAN13") {
    if (!/^\d+$/.test(trimmed) || (trimmed.length !== 12 && trimmed.length !== 13)) {
      return "EAN-13 requires 13 digits (or 12 digits + auto checksum).";
    }
    return null;
  }
  if (format === "UPC") {
    if (!/^\d{12}$/.test(trimmed)) {
      return "UPC-A requires 12 digits.";
    }
    return null;
  }
  if (format === "CODE39") {
    if (!/^[A-Z0-9\-.$/+% ]+$/.test(trimmed.toUpperCase())) {
      return "Code39 accepts A-Z, 0-9, and a few symbols.";
    }
    return null;
  }
  return null;
}

export function BarcodeGeneratorTool() {
  const [text, setText] = useState("GeekTools");
  const [format, setFormat] = useState<Format>("CODE128");
  const [width, setWidth] = useState(2);
  const [height, setHeight] = useState(100);
  const [showText, setShowText] = useState(true);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [hasRendered, setHasRendered] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const validationError = validate(text, format);

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const value = text.trim();
      if (value === "" || validationError) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
        setHasRendered(false);
        setRenderError(null);
        setPreviewUrl("");
        return;
      }
      try {
        const { default: JsBarcode } = await import("jsbarcode");
        JsBarcode(canvas, value, {
          format,
          width,
          height,
          displayValue: showText,
          background: "#ffffff",
          lineColor: "#000000",
          margin: 10,
        });
        setHasRendered(true);
        setRenderError(null);
        setPreviewUrl(canvas.toDataURL("image/png"));
      } catch (err) {
        setHasRendered(false);
        setPreviewUrl("");
        setRenderError(err instanceof Error ? err.message : String(err));
      }
    }, 150);

    return () => window.clearTimeout(timer);
  }, [text, format, width, height, showText, validationError]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) {
        toast.error("Failed to create PNG");
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "barcode.png";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Downloaded as barcode.png");
    }, "image/png");
  };

  const handleDownloadSvg = async () => {
    const value = text.trim();
    if (value === "" || validationError) return;
    try {
      const { default: JsBarcode } = await import("jsbarcode");
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      JsBarcode(svg, value, {
        format,
        width,
        height,
        displayValue: showText,
        background: "#ffffff",
        lineColor: "#000000",
        margin: 10,
      });
      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svg);
      const blob = new Blob([svgString], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "barcode.svg";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Downloaded as barcode.svg");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create SVG");
    }
  };

  const handleReset = () => {
    setText("");
    setFormat("CODE128");
    setWidth(2);
    setHeight(100);
    setShowText(true);
    setRenderError(null);
    setHasRendered(false);
    setPreviewUrl("");
    toast.success("Cleared");
  };

  const inputClass =
    "border-line bg-card text-foreground focus:border-line-strong h-9 w-full rounded-md border px-3 text-sm outline-none";

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors disabled:opacity-50";

  return (
    <div className="flex flex-col gap-6">
      <canvas ref={canvasRef} className="hidden" />

      <InputPanel
        label="INPUT"
        sublabel="BARCODE"
        action={<TryExample onLoad={() => setText("GEEK123")} />}
      >
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium" htmlFor="barcode-value">
            Barcode value
          </label>
          <span className="text-muted-foreground text-xs">
            Type the text or number you want to turn into a barcode.
          </span>
          <input
            id="barcode-value"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={PLACEHOLDERS[format]}
            className={`${inputClass} mt-1 font-mono`}
          />
        </div>

        <div className="mt-3">
          <AdvancedOptions label="More options">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium">Barcode type</span>
                <div className="flex flex-wrap gap-2">
                  {FORMAT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setFormat(opt.value)}
                      className={`h-8 rounded-md border px-3 text-xs transition-colors ${
                        format === opt.value
                          ? "border-line-strong bg-secondary text-foreground"
                          : "border-line bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="flex flex-col gap-1 text-xs font-medium">
                  Bar width: {width}
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={width}
                    onChange={(e) => setWidth(Number(e.target.value))}
                    className="w-full"
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs font-medium">
                  Height: {height}
                  <input
                    type="range"
                    min={50}
                    max={200}
                    value={height}
                    onChange={(e) => setHeight(Number(e.target.value))}
                    className="w-full"
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={showText}
                  onChange={(e) => setShowText(e.target.checked)}
                  className="border-line bg-card accent-primary h-4 w-4 rounded border"
                />
                Show text below barcode
              </label>
            </div>
          </AdvancedOptions>
        </div>
      </InputPanel>

      <OutputPanel
        state={validationError || renderError ? "error" : hasRendered ? "success" : "idle"}
        status="READY"
        emptyIcon="|||"
        emptyTitle="Barcode preview will appear here"
        emptyHint="Enter a value above to generate"
        errorMessage={validationError ?? renderError ?? "Could not draw the barcode."}
        action={
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={!hasRendered}
              className={ghostButton}
            >
              <Download className="h-3 w-3" />
              PNG
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              disabled={!hasRendered}
              className={ghostButton}
            >
              <Download className="h-3 w-3" />
              SVG
            </button>
            <button type="button" onClick={handleReset} className={ghostButton}>
              Reset
            </button>
          </div>
        }
      >
        {previewUrl ? (
          <div className="border-line flex items-center justify-center rounded-md border bg-white p-4 dark:bg-[#0f172a]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewUrl} alt="Barcode preview" className="max-w-full" />
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
