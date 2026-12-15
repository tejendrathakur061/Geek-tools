import type { ReactNode } from "react";

export function StepHint({
  step,
  total,
  children,
}: {
  step: number;
  total: number;
  children: ReactNode;
}) {
  return (
    <div className="text-muted-foreground mb-3 flex items-start gap-2 text-xs">
      <span className="border-line inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border font-mono text-[10px]">
        {step}
      </span>
      <span>
        Step {step} of {total} — {children}
      </span>
    </div>
  );
}
