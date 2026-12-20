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
    <div className="mb-3 flex items-start gap-2 text-xs text-[#707375] dark:text-[#94a3b8]">
      <span className="inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border border-[#e5e5e5] text-[10px] dark:border-[#334155]">
        {step}
      </span>
      <span>
        Step {step} of {total} — {children}
      </span>
    </div>
  );
}
