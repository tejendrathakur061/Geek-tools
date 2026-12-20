"use client";

import { Check, Copy } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "cn";

export function CopyIconButton({
  onClick,
  ariaLabel,
  className,
  iconClassName = "h-4 w-4",
  children,
  copiedLabel = "Copied",
}: {
  onClick?: () => void | Promise<void>;
  ariaLabel: string;
  className?: string;
  iconClassName?: string;
  children?: ReactNode;
  copiedLabel?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  const handleClick = async () => {
    await onClick?.();
    setCopied(true);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center justify-center transition-all duration-150 active:scale-[0.98]",
        !children && "min-h-10 min-w-10 sm:min-h-0 sm:min-w-0 sm:p-1",
        className,
      )}
    >
      {copied ? (
        <Check className={cn(iconClassName, "transition-opacity duration-150")} />
      ) : (
        <Copy className={cn(iconClassName, "transition-opacity duration-150")} />
      )}
      {children ? <span>{copied ? copiedLabel : children}</span> : null}
    </button>
  );
}
