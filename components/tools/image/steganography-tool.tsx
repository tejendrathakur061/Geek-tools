"use client";

import { Copy, Download, ImageIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { FileDropzone } from "@/components/tools/shared/file-dropzone";
import { StepHint } from "@/components/tools/shared/step-hint";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { TextareaInput } from "@/components/tools/shared/textarea-input";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { downloadBlob } from "@/lib/utils/download";
import { formatBytes } from "@/lib/utils/format";
import { validateImageFiles } from "@/lib/utils/image-validate";
import { decodeTextFromImage, encodeTextInImage } from "@/lib/utils/steganography";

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

export function SteganographyTool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [encodeText, setEncodeText] = useState("Secret message hidden in this image!");
  const [encodeFile, setEncodeFile] = useState<File | null>(null);
  const [encodeImageURL, setEncodeImageURL] = useState<string | null>(null);
  const [encodeDims, setEncodeDims] = useState<{ width: number; height: number } | null>(null);
  const [decodeFile, setDecodeFile] = useState<File | null>(null);
  const [decodeImageURL, setDecodeImageURL] = useState<string | null>(null);
  const [showDecoded, setShowDecoded] = useState<string | null>(null);
  const [encodedURL, setEncodedURL] = useState<string | null>(null);

  const encodeState = useToolState<{ blob: Blob; filename: string }>();
  const decodeState = useToolState<{ text: string }>();

  const isProcessing = encodeState.isProcessing || decodeState.isProcessing;

  useEffect(() => {
    if (!encodeState.result) {
      setEncodedURL(null);
      return;
    }
    const url = URL.createObjectURL(encodeState.result.blob);
    setEncodedURL(url);
    return () => URL.revokeObjectURL(url);
  }, [encodeState.result]);

  const capacity =
    encodeDims !== null ? Math.floor((encodeDims.width * encodeDims.height * 3) / 8) - 4 : 0;
  const textByteLength = new TextEncoder().encode(encodeText).length;
  const textTooLarge = encodeDims !== null && textByteLength > capacity;

  const handleEncodeFiles = async (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;
    const { valid, rejected } = await validateImageFiles([selected]);
    if (valid.length === 0) {
      toast.error(rejected[0]?.reason ?? "Not a supported image");
      return;
    }
    if (encodeImageURL) URL.revokeObjectURL(encodeImageURL);
    const url = URL.createObjectURL(selected);
    const img = await loadImage(selected);
    setEncodeFile(selected);
    setEncodeImageURL(url);
    setEncodeDims({ width: img.width, height: img.height });
    encodeState.reset();
    if (img.width < 100 || img.height < 100) {
      toast.warning("Image is small; capacity may be limited.");
    }
  };

  const handleDecodeFiles = async (incoming: File[]) => {
    const selected = incoming[0];
    if (!selected) return;
    const { valid, rejected } = await validateImageFiles([selected]);
    if (valid.length === 0) {
      toast.error(rejected[0]?.reason ?? "Not a supported image");
      return;
    }
    if (decodeImageURL) URL.revokeObjectURL(decodeImageURL);
    const url = URL.createObjectURL(selected);
    setDecodeFile(selected);
    setDecodeImageURL(url);
    setShowDecoded(null);
    decodeState.reset();
  };

  const handleEncode = async () => {
    if (!encodeFile || !encodeText.trim()) return;
    await encodeState.run(async () => {
      const blob = await encodeTextInImage(encodeFile, encodeText);
      const baseName = encodeFile.name.replace(/\.[^.]+$/, "");
      return { blob, filename: `stego-${baseName}.png` };
    });
  };

  const handleDecode = async () => {
    if (!decodeFile) return;
    await decodeState.run(async () => {
      const text = await decodeTextFromImage(decodeFile);
      setShowDecoded(text);
      return { text };
    });
  };

  const handleEncodeDownload = () => {
    if (!encodeState.result) return;
    downloadBlob(encodeState.result.blob, encodeState.result.filename);
    toast.success(`Downloaded as ${encodeState.result.filename}`);
  };

  const handleEncodeReset = () => {
    if (encodeImageURL) URL.revokeObjectURL(encodeImageURL);
    setEncodeText("");
    setEncodeFile(null);
    setEncodeImageURL(null);
    setEncodeDims(null);
    encodeState.reset();
    toast.success("Cleared");
  };

  const handleDecodeReset = () => {
    if (decodeImageURL) URL.revokeObjectURL(decodeImageURL);
    setDecodeFile(null);
    setDecodeImageURL(null);
    setShowDecoded(null);
    decodeState.reset();
    toast.success("Cleared");
  };

  const handleCopyDecoded = async () => {
    if (!showDecoded) return;
    try {
      await navigator.clipboard.writeText(showDecoded);
      toast.success("Copied hidden text");
    } catch {
      toast.error("Copy failed. Select the text and copy it yourself.");
    }
  };

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors disabled:opacity-50";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel={mode === "encode" ? "MESSAGE + PNG" : "PNG"}
        action={
          mode === "encode" ? (
            <TryExample onLoad={() => setEncodeText("This is a secret message")} />
          ) : undefined
        }
      >
        <div className="border-line bg-background text-muted-foreground rounded-md border p-3 text-xs leading-relaxed">
          <span className="text-foreground font-medium">LSB steganography. </span>
          Your message is embedded in the least-significant bits of the image&apos;s pixels. The
          image looks identical to the eye. Only PNG works — JPEG recompression destroys the
          message.
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode("encode")}
            className={`h-8 rounded-md border px-3 text-xs transition-colors ${
              mode === "encode"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-line bg-card text-foreground hover:bg-secondary"
            }`}
          >
            Hide text
          </button>
          <button
            type="button"
            onClick={() => setMode("decode")}
            className={`h-8 rounded-md border px-3 text-xs transition-colors ${
              mode === "decode"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-line bg-card text-foreground hover:bg-secondary"
            }`}
          >
            Reveal text
          </button>
        </div>

        {mode === "encode" ? (
          <div className="mt-4 flex flex-col gap-4">
            <StepHint step={1} total={2}>
              Type a short message and add a PNG image.
            </StepHint>
            <TextareaInput
              label="Secret message"
              value={encodeText}
              onChange={setEncodeText}
              placeholder="Type the text you want to hide…"
              hint="Keep it short. Long text needs a bigger image."
              mono={false}
              minRows={3}
              id="stego-message"
            />
            <p className="text-muted-foreground text-xs">
              {new TextEncoder().encode(encodeText).length} characters
            </p>

            <FileDropzone
              accept="image/png,.png"
              multiple={false}
              maxSizeMB={20}
              onFiles={handleEncodeFiles}
              label="Drop a PNG to hide your message in"
              hint="PNG only. The output will look identical to the input — but contain your hidden text."
              disabled={isProcessing}
            />

            {encodeFile && encodeImageURL ? (
              <div className="border-line bg-background flex items-center gap-3 rounded-md border p-3">
                <ImageIcon className="text-muted-foreground h-4 w-4 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{encodeFile.name}</p>
                  <p className="text-muted-foreground font-mono text-xs">
                    {encodeDims ? `${encodeDims.width}×${encodeDims.height}` : ""} ·{" "}
                    {formatBytes(encodeFile.size)}
                  </p>
                </div>
              </div>
            ) : null}

            {encodeDims !== null && encodeText.trim() !== "" ? (
              <p
                className={
                  textTooLarge ? "text-destructive text-xs" : "text-muted-foreground text-xs"
                }
              >
                {textTooLarge
                  ? `Text is too large for this image. Max: ${capacity} bytes.`
                  : `Text fits — ${textByteLength} / ${capacity} bytes used.`}
              </p>
            ) : null}
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-4">
            <FileDropzone
              accept="image/png,.png"
              multiple={false}
              maxSizeMB={20}
              onFiles={handleDecodeFiles}
              label="Drop a PNG with hidden text"
              hint="Must be the exact PNG output from this tool — JPEG compression destroys hidden data."
              disabled={isProcessing}
            />

            {decodeFile && decodeImageURL ? (
              <div className="border-line bg-background flex items-center gap-3 rounded-md border p-3">
                <ImageIcon className="text-muted-foreground h-4 w-4 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{decodeFile.name}</p>
                  <p className="text-muted-foreground font-mono text-xs">
                    {formatBytes(decodeFile.size)}
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </InputPanel>

      {mode === "encode" ? (
        <StepHint step={2} total={2}>
          Click Hide text in image.
        </StepHint>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        {mode === "encode" ? (
          <button
            type="button"
            onClick={handleEncode}
            disabled={!encodeFile || !encodeText.trim() || textTooLarge || isProcessing}
            className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-50"
          >
            Hide text in image
          </button>
        ) : (
          <button
            type="button"
            onClick={handleDecode}
            disabled={!decodeFile || isProcessing}
            className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-50"
          >
            Reveal hidden text
          </button>
        )}
        <div className="flex-1" />
        <button
          type="button"
          onClick={mode === "encode" ? handleEncodeReset : handleDecodeReset}
          disabled={isProcessing}
          className="text-muted-foreground hover:text-foreground h-9 rounded-md px-3 text-sm transition-colors disabled:opacity-50"
        >
          Reset
        </button>
      </div>

      <OutputPanel
        state={mode === "encode" ? encodeState.state : decodeState.state}
        status="READY"
        emptyIcon="◐"
        emptyTitle={
          mode === "encode"
            ? "Your image with hidden text will appear here"
            : "Decoded text will appear here"
        }
        emptyHint={
          mode === "encode"
            ? "Type a message, add a PNG, then click Hide text in image"
            : "Drop a PNG with hidden text"
        }
        errorMessage={
          mode === "encode"
            ? (encodeState.error ?? "Unknown error")
            : "No hidden message found. The image may not have been encoded by this tool, or was saved as JPEG (which destroys hidden data)."
        }
        processingLabel={mode === "encode" ? "Hiding text…" : "Revealing text…"}
        action={
          mode === "encode" ? (
            encodeState.result ? (
              <button type="button" onClick={handleEncodeDownload} className={ghostButton}>
                <Download className="h-3 w-3" />
                Download
              </button>
            ) : null
          ) : showDecoded ? (
            <button type="button" onClick={handleCopyDecoded} className={ghostButton}>
              <Copy className="h-3 w-3" />
              Copy
            </button>
          ) : null
        }
      >
        {mode === "encode" && encodeState.result ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm">
              Encoded image ready · {formatBytes(encodeState.result.blob.size)}
            </p>
            {encodedURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={encodedURL}
                alt="Encoded image preview"
                className="border-line mt-2 max-h-64 rounded-md border object-contain"
              />
            ) : null}
            <p className="text-muted-foreground text-xs">
              The image looks unchanged. Use this tool to reveal the text later.
            </p>
          </div>
        ) : null}

        {mode === "decode" && showDecoded !== null ? (
          <div className="border-line bg-background rounded-md border p-3">
            <p className="text-sm whitespace-pre-wrap">{showDecoded}</p>
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
