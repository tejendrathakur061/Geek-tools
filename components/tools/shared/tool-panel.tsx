import type { ReactNode } from "react";
import { ErrorPanel } from "./error-panel";
import { ProcessingIndicator } from "./processing-indicator";

export function InputPanel({
  label,
  sublabel,
  action,
  children,
}: {
  label: string;
  sublabel?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#eef0f6] bg-white p-5 shadow-[0_8px_30px_rgb(79,70,229,0.06)] md:p-6 dark:border-[#1e293b] dark:bg-[#131a2a]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium tracking-wide text-[#64748b] uppercase dark:text-[#94a3b8]">
            {label}
          </span>
          {sublabel ? (
            <span className="text-xs text-[#64748b] dark:text-[#94a3b8]/60">{sublabel}</span>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

export function OutputPanel({
  state,
  action,
  status,
  emptyIcon,
  emptyTitle,
  emptyHint,
  processingLabel = "Processing…",
  progress,
  errorMessage,
  children,
}: {
  state: "idle" | "processing" | "success" | "error";
  action?: ReactNode;
  status?: string;
  emptyIcon?: ReactNode;
  emptyTitle: string;
  emptyHint?: string;
  processingLabel?: string;
  progress?: number | null;
  errorMessage?: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#eef0f6] bg-white p-5 shadow-[0_8px_30px_rgb(79,70,229,0.06)] md:p-6 dark:border-[#1e293b] dark:bg-[#131a2a]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium tracking-wide text-[#64748b] uppercase dark:text-[#94a3b8]">
            OUTPUT
          </span>
          {state === "success" && status ? (
            <span className="text-xs text-[#64748b] dark:text-[#94a3b8]/60">· {status}</span>
          ) : null}
        </div>
        {action && state === "success" ? action : null}
      </div>

      {state === "idle" ? (
        <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          {emptyIcon ? (
            <div className="text-4xl text-[#64748b] dark:text-[#94a3b8]/30">{emptyIcon}</div>
          ) : null}
          <p className="text-sm text-[#64748b] dark:text-[#94a3b8]">{emptyTitle}</p>
          {emptyHint ? (
            <p className="text-xs text-[#64748b] dark:text-[#94a3b8]/60">{emptyHint}</p>
          ) : null}
        </div>
      ) : null}

      {state === "processing" ? (
        <ProcessingIndicator label={processingLabel} progress={progress} />
      ) : null}

      {state === "error" ? errorMessage ? <ErrorPanel message={errorMessage} /> : children : null}

      {state === "success" ? children : null}
    </div>
  );
}
