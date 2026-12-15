"use client";

import { Check, Copy, Download, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const buttonClass =
  "text-xs px-3 h-8 rounded-md border border-line bg-card text-foreground hover:bg-secondary transition-colors inline-flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed";

export function ActionBar({
  onCopy,
  onDownload,
  onReset,
  copyLabel = "Copy",
  downloadLabel = "Download",
  resetLabel = "Reset",
  copyDisabled = false,
  downloadDisabled = false,
  resetDisabled = false,
  children,
}: {
  onCopy?: () => void | Promise<void>;
  onDownload?: () => void;
  onReset?: () => void;
  copyLabel?: string;
  downloadLabel?: string;
  resetLabel?: string;
  copyDisabled?: boolean;
  downloadDisabled?: boolean;
  resetDisabled?: boolean;
  children?: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  const [resetting, setResetting] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) {
        window.clearTimeout(timer.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    if (!onCopy) {
      return;
    }

    setCopied(true);

    try {
      await onCopy();
    } catch {
      setCopied(false);
      return;
    }

    if (timer.current !== null) {
      window.clearTimeout(timer.current);
    }

    timer.current = window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {children}

      <div className="ml-auto flex flex-wrap items-center gap-2">
        {onCopy ? (
          <button
            type="button"
            onClick={handleCopy}
            disabled={copyDisabled}
            className={`${buttonClass} transition-all duration-150 active:scale-[0.98]`}
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 transition-opacity duration-150" />
            ) : (
              <Copy className="h-3.5 w-3.5 transition-opacity duration-150" />
            )}
            {copied ? "Copied" : copyLabel}
          </button>
        ) : null}

        {onDownload ? (
          <button
            type="button"
            onClick={onDownload}
            disabled={downloadDisabled}
            className={`${buttonClass} transition-all duration-150 active:scale-[0.98]`}
          >
            <Download className="h-3.5 w-3.5" />
            {downloadLabel}
          </button>
        ) : null}

        {onReset ? (
          <button
            type="button"
            onClick={async () => {
              setResetting(true);
              await onReset?.();
              window.setTimeout(() => setResetting(false), 100);
            }}
            disabled={resetDisabled}
            className={`text-muted-foreground hover:text-foreground inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${resetting ? "opacity-50" : ""}`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {resetLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}
