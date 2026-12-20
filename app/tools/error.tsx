"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center sm:py-24 md:px-6">
      <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">Error</p>
      <h1 className="mt-2 text-2xl font-semibold">Something went wrong</h1>
      <p className="text-muted-foreground mt-2 font-mono text-sm break-words">{error.message}</p>
      {error.digest ? (
        <p className="text-muted-foreground/60 mt-1 text-xs">Ref: {error.digest}</p>
      ) : null}
      <div className="mt-6 flex justify-center gap-2">
        <button
          type="button"
          onClick={reset}
          className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-9 items-center justify-center rounded-md px-4 text-sm transition-colors"
        >
          Try again
        </button>
        <Link
          href="/tools"
          className="border-line bg-card text-foreground hover:bg-secondary inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm transition-colors"
        >
          Back to All Tools
        </Link>
      </div>
    </div>
  );
}
