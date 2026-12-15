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
    <div className="border-line bg-card rounded-md border p-4 md:p-6">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
            {label}
          </span>
          {sublabel ? (
            <span className="text-muted-foreground/40 font-mono text-[10px]">{sublabel}</span>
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
    <div className="border-line bg-card rounded-md border p-4 md:p-6">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
            OUTPUT
          </span>
          {state === "success" && status ? (
            <span className="text-muted-foreground/40 font-mono text-[10px]">· {status}</span>
          ) : null}
        </div>
        {action && state === "success" ? action : null}
      </div>

      {state === "idle" ? (
        <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          {emptyIcon ? (
            <div className="text-muted-foreground/30 font-mono text-4xl tracking-tighter">
              {emptyIcon}
            </div>
          ) : null}
          <p className="text-muted-foreground text-xs">{emptyTitle}</p>
          {emptyHint ? (
            <p className="text-muted-foreground/60 font-mono text-[10px]">{emptyHint}</p>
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
