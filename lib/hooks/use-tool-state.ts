"use client";

import { useCallback, useState } from "react";

export type ToolState = "idle" | "processing" | "success" | "error";

export function useToolState<T = unknown>() {
  const [state, setState] = useState<ToolState>("idle");
  const [result, setResult] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);

  const run = useCallback(async (fn: () => Promise<T> | T) => {
    setState("processing");
    setError(null);
    setProgress(null);

    try {
      const value = await fn();
      setResult(value);
      setState("success");
      return value;
    } catch (thrown) {
      setError(thrown instanceof Error ? thrown.message : String(thrown));
      setState("error");
      return undefined;
    } finally {
      setProgress(null);
    }
  }, []);

  const reset = useCallback(() => {
    setState("idle");
    setResult(null);
    setError(null);
    setProgress(null);
  }, []);

  return {
    state,
    result,
    error,
    progress,
    run,
    setProgress,
    reset,
    isProcessing: state === "processing",
  };
}
