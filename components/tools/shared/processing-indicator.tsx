"use client";

import { useEffect, useState } from "react";

export function ProcessingIndicator({
  progress,
  label = "PROCESSING…",
}: {
  progress?: number | null;
  label?: string;
}) {
  const [visible, setVisible] = useState(false);
  const hasProgress = typeof progress === "number";

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 200);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="flex flex-col items-center gap-3 py-10">
      <div className="border-muted border-t-foreground h-6 w-6 animate-spin rounded-full border-2" />
      <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">{label}</p>

      {hasProgress ? (
        <div className="bg-secondary h-1 w-48 overflow-hidden rounded-full">
          <div
            className="bg-foreground h-full transition-[width]"
            style={{ width: `${progress}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}
