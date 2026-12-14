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
    <div className="border-line mx-auto max-w-6xl border-t px-6 py-16">
      <div className="flex items-baseline justify-between">
        <div>
          <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
            RECENT
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">Recently used</h2>
        </div>
        <button
          type="button"
          onClick={clearRecent}
          className="text-muted-foreground hover:text-foreground text-xs underline-offset-2 hover:underline"
        >
          Clear
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {recentTools.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>
    </div>
  );
}
