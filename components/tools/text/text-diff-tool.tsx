"use client";

import { useEffect, useMemo, useState } from "react";
import { diffLines, type Change } from "diff";
import { toast } from "sonner";
import { ActionBar } from "@/components/tools/shared/action-bar";
import { ErrorPanel } from "@/components/tools/shared/error-panel";
import { OutputEmpty } from "@/components/tools/shared/output-empty";
import { ProcessingIndicator } from "@/components/tools/shared/processing-indicator";
import { TextareaInput } from "@/components/tools/shared/textarea-input";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

type DiffResult = {
  changes: Change[];
};

type Row = {
  left?: { text: string; kind: "context" | "removed" };
  right?: { text: string; kind: "context" | "added" };
};

function countLines(value: string): number {
  if (value === "") return 0;
  return value.endsWith("\n") ? value.split("\n").length - 1 : value.split("\n").length;
}

function buildRows(changes: Change[]): Row[] {
  const rows: Row[] = [];
  let pendingRemoved: string[] = [];
  let pendingAdded: string[] = [];

  const flush = () => {
    const max = Math.max(pendingRemoved.length, pendingAdded.length);
    for (let i = 0; i < max; i += 1) {
      rows.push({
        left:
          pendingRemoved[i] !== undefined
            ? { text: pendingRemoved[i], kind: "removed" }
            : undefined,
        right: pendingAdded[i] !== undefined ? { text: pendingAdded[i], kind: "added" } : undefined,
      });
    }
    pendingRemoved = [];
    pendingAdded = [];
  };

  for (const change of changes) {
    const lines = change.value.split("\n");
    if (change.value.endsWith("\n")) lines.pop();

    if (change.removed) {
      if (pendingAdded.length > 0) flush();
      pendingRemoved.push(...lines);
    } else if (change.added) {
      pendingAdded.push(...lines);
    } else {
      if (pendingRemoved.length > 0 || pendingAdded.length > 0) flush();
      for (const line of lines) {
        rows.push({
          left: { text: line, kind: "context" },
          right: { text: line, kind: "context" },
        });
      }
    }
  }

  if (pendingRemoved.length > 0 || pendingAdded.length > 0) flush();

  return rows;
}

function buildUnifiedText(changes: Change[]): string {
  return changes
    .map((change) => {
      const prefix = change.added ? "+" : change.removed ? "-" : " ";
      const lines = change.value.split("\n");
      if (change.value.endsWith("\n")) lines.pop();
      return lines.map((line) => `${prefix} ${line}`).join("\n");
    })
    .filter(Boolean)
    .join("\n");
}

export function TextDiffTool() {
  const [original, setOriginal] = useState("");
  const [modified, setModified] = useState("");
  const [mode, setMode] = useState<"unified" | "side-by-side">("unified");

  const { state, result, error, run, reset } = useToolState<DiffResult>();

  const isProcessing = state === "processing";
  const data = result;

  const rows = useMemo(() => {
    if (!data) return [];
    return buildRows(data.changes);
  }, [data]);

  const stats = useMemo(() => {
    if (!data) return { additions: 0, removals: 0 };
    let additions = 0;
    let removals = 0;
    for (const change of data.changes) {
      const n = countLines(change.value);
      if (change.added) additions += n;
      if (change.removed) removals += n;
    }
    return { additions, removals };
  }, [data]);

  const isIdentical = useMemo(() => {
    if (!data) return false;
    return data.changes.every((change) => !change.added && !change.removed);
  }, [data]);

  const unifiedText = useMemo(() => {
    if (!data) return "";
    return buildUnifiedText(data.changes);
  }, [data]);

  const handleCopy = async () => {
    const copied = await copyToClipboard(unifiedText);
    if (copied) {
      toast.success("Copied to clipboard");
    } else {
      toast.error("Copy failed");
    }
  };

  const handleDownload = () => {
    downloadText(unifiedText, "diff.patch", "text/x-diff");
    toast.success("Downloaded");
  };

  const handleReset = () => {
    setOriginal("");
    setModified("");
    reset();
    toast.success("Reset");
  };

  const handleTryExample = () => {
    setOriginal(
      "The quick brown fox jumps over the lazy dog.\nPack my box with five dozen liquor jugs.\nHow vexingly quick daft zebras jump!",
    );
    setModified(
      "The quick brown fox leaps over the lazy dog.\nPack my box with five dozen liquor jugs.\nThe five boxing wizards jump quickly.\nHow vexingly quick daft zebras jump!",
    );
  };

  useEffect(() => {
    if (original.trim() === "" || modified.trim() === "") {
      reset();
      return;
    }
    const timer = setTimeout(() => {
      run(() => {
        const result = diffLines(original, modified);
        return { changes: result };
      });
    }, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [original, modified, mode]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleTryExample}
          className="text-muted-foreground hover:text-foreground text-xs underline underline-offset-4"
        >
          Try an example
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <TextareaInput
          value={original}
          onChange={setOriginal}
          placeholder="Original text…"
          mono
          minRows={10}
          label="Original"
          disabled={isProcessing}
        />
        <TextareaInput
          value={modified}
          onChange={setModified}
          placeholder="Modified text…"
          mono
          minRows={10}
          label="Modified"
          disabled={isProcessing}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setMode("unified")}
          className={`h-8 rounded-md border px-3 text-xs transition-colors ${
            mode === "unified"
              ? "border-line-strong bg-secondary text-foreground"
              : "border-line bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          Unified
        </button>
        <button
          type="button"
          onClick={() => setMode("side-by-side")}
          className={`h-8 rounded-md border px-3 text-xs transition-colors ${
            mode === "side-by-side"
              ? "border-line-strong bg-secondary text-foreground"
              : "border-line bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          Side-by-side
        </button>
      </div>

      <ActionBar
        onCopy={data ? handleCopy : undefined}
        onDownload={data ? handleDownload : undefined}
        onReset={handleReset}
        copyDisabled={isProcessing || !data}
        downloadDisabled={isProcessing || !data}
      />

      <div>
        <p className="text-muted-foreground mb-2 font-mono text-[11px] tracking-[0.14em] uppercase">
          Output
        </p>
        {state === "processing" ? (
          <ProcessingIndicator />
        ) : state === "error" ? (
          <ErrorPanel message={error ?? "Unknown error"} />
        ) : state === "success" && data ? (
          <div className="flex flex-col gap-3">
            {isIdentical ? (
              <p className="text-muted-foreground py-8 text-center text-sm">No differences.</p>
            ) : (
              <>
                <p className="text-sm font-medium">
                  {stats.additions} additions, {stats.removals} removals
                </p>

                {mode === "unified" ? (
                  <div className="border-line bg-card overflow-hidden rounded-md border">
                    {data.changes.map((change, ci) => {
                      const lines = change.value.split("\n");
                      if (change.value.endsWith("\n")) lines.pop();
                      const prefix = change.added ? "+" : change.removed ? "-" : " ";
                      const rowClass = change.added
                        ? "bg-emerald-500/5 dark:bg-emerald-500/10 border-l-2 border-emerald-600"
                        : change.removed
                          ? "bg-red-500/5 dark:bg-red-500/10 border-l-2 border-red-600"
                          : "bg-card";

                      return lines.map((line, li) => (
                        <div
                          key={`${ci}-${li}`}
                          className={`flex gap-2 px-3 py-0.5 font-mono text-xs whitespace-pre ${rowClass}`}
                        >
                          <span className="text-muted-foreground w-4 flex-shrink-0">{prefix}</span>
                          <span className="break-all whitespace-pre-wrap">{line}</span>
                        </div>
                      ));
                    })}
                  </div>
                ) : (
                  <div className="border-line divide-line grid grid-cols-2 divide-x overflow-hidden rounded-md border">
                    <div>
                      <div className="bg-secondary/50 text-muted-foreground px-3 py-1.5 font-mono text-xs uppercase">
                        Original
                      </div>
                      {rows.map((row, i) => {
                        const kind = row.left?.kind ?? "context";
                        const rowClass =
                          kind === "removed"
                            ? "bg-red-500/5 dark:bg-red-500/10 border-l-2 border-red-600"
                            : "bg-card";
                        return (
                          <div
                            key={i}
                            className={`flex gap-2 px-2 py-0.5 font-mono text-xs break-all whitespace-pre-wrap ${rowClass}`}
                          >
                            <span className="text-muted-foreground w-4 flex-shrink-0">
                              {kind === "removed" ? "-" : " "}
                            </span>
                            <span>{row.left?.text ?? ""}</span>
                          </div>
                        );
                      })}
                    </div>
                    <div>
                      <div className="bg-secondary/50 text-muted-foreground px-3 py-1.5 font-mono text-xs uppercase">
                        Modified
                      </div>
                      {rows.map((row, i) => {
                        const kind = row.right?.kind ?? "context";
                        const rowClass =
                          kind === "added"
                            ? "bg-emerald-500/5 dark:bg-emerald-500/10 border-l-2 border-emerald-600"
                            : "bg-card";
                        return (
                          <div
                            key={i}
                            className={`flex gap-2 px-2 py-0.5 font-mono text-xs break-all whitespace-pre-wrap ${rowClass}`}
                          >
                            <span className="text-muted-foreground w-4 flex-shrink-0">
                              {kind === "added" ? "+" : " "}
                            </span>
                            <span>{row.right?.text ?? ""}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <OutputEmpty
            message="Diff will appear here."
            hint="Enter text in both fields to compare."
          />
        )}
      </div>
    </div>
  );
}
