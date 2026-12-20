"use client";

import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

export function AdvancedOptions({
  children,
  label = "More options",
  defaultOpen = false,
}: {
  children: ReactNode;
  label?: string;
  defaultOpen?: boolean;
}) {
  return (
    <details className="group" open={defaultOpen}>
      <summary className="text-muted-foreground hover:text-foreground inline-flex min-h-10 cursor-pointer list-none items-center gap-1 text-xs transition-colors sm:min-h-0 [&::-webkit-details-marker]:hidden">
        <span>{label}</span>
        <ChevronDown className="h-3 w-3 transition-transform group-open:rotate-180" />
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}
