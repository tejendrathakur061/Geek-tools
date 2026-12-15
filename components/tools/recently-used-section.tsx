"use client";

import { useRecentlyUsed } from "@/lib/hooks/use-recently-used";
import { getToolBySlug } from "@/lib/tools/registry";
import type { Tool } from "@/lib/tools/types";
import { ToolCard } from "./tool-card";

export function RecentlyUsedSection() {
  const { recent, clearRecent } = useRecentlyUsed();

  const recentTools = recent
    .map((slug) => getToolBySlug(slug))
    .filter((tool): tool is Tool => Boolean(tool));

  if (recentTools.length === 0) {
    return null;
  }

  return (
    <div className="border-line mx-auto max-w-6xl border-t px-4 py-12 md:px-6 md:py-16">
      <div className="mb-6 flex items-center gap-3">
        <span className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
          RECENT
        </span>
        <div className="bg-line h-px flex-1" />
        <span className="text-muted-foreground/60 font-mono text-[10px]">03 / 04</span>
      </div>

      <div className="mb-8 flex items-baseline justify-between gap-3">
        <h2 className="text-2xl font-semibold tracking-tight">Recently used</h2>
        <button
          type="button"
          onClick={clearRecent}
          className="text-muted-foreground hover:text-foreground text-xs underline-offset-2 hover:underline"
        >
          Clear
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {recentTools.map((tool, index) => (
          <ToolCard key={tool.id} tool={tool} index={index} />
        ))}
      </div>
    </div>
  );
}
