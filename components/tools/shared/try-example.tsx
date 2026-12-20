"use client";

export function TryExample({
  onLoad,
  label = "Try an example",
}: {
  onLoad: () => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onLoad}
      className="text-muted-foreground hover:text-foreground inline-flex items-center text-xs underline underline-offset-4 transition-colors"
    >
      {label} →
    </button>
  );
}
