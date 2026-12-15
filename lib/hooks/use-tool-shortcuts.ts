"use client";

import { useEffect } from "react";

type ToolShortcuts = {
  onCopy?: () => void;
  onDownload?: () => void;
  onReset?: () => void;
  onPrimary?: () => void;
};

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") return true;
  return target.isContentEditable;
}

export function useToolShortcuts({ onCopy, onDownload, onReset, onPrimary }: ToolShortcuts) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;

      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;

      if (event.key.toLowerCase() === "c" && event.shiftKey) {
        if (!onCopy) return;
        event.preventDefault();
        onCopy();
        return;
      }

      if (event.key.toLowerCase() === "s" && !event.shiftKey) {
        if (!onDownload) return;
        event.preventDefault();
        onDownload();
        return;
      }

      if (event.key.toLowerCase() === "r" && event.shiftKey) {
        if (!onReset) return;
        event.preventDefault();
        onReset();
        return;
      }

      if (event.key === "Enter") {
        if (!onPrimary) return;
        event.preventDefault();
        onPrimary();
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCopy, onDownload, onReset, onPrimary]);
}
