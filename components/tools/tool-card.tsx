"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import type { ToolCardData } from "@/lib/tools/types";
import { categories } from "@/lib/tools/categories";
import { useFavorites } from "@/lib/hooks/use-favorites";
import { ToolIcon } from "./tool-icon";

export function ToolCard({ tool }: { tool: ToolCardData }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const isFav = isFavorite(tool.slug);
  const categoryName =
    categories.find((category) => category.id === tool.category)?.name ?? tool.category;

  const favoriteButton = (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleFavorite(tool.slug);
      }}
      aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
      aria-pressed={isFav}
      className={`transition-opacity ${
        isFav ? "opacity-100" : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
      }`}
    >
      <Heart
        className={`h-3.5 w-3.5 ${
          isFav ? "text-foreground fill-current" : "text-muted-foreground/40"
        }`}
      />
    </button>
  );

  return (
    <Link
      href={`/tools/${tool.category}/${tool.slug}`}
      className="group bg-card hover:bg-secondary/40 focus-visible:bg-secondary/60 border-line relative block rounded-md border transition-colors focus-visible:outline-none"
    >
      {/* Mobile: compact list row */}
      <div className="flex items-center gap-3 p-4 sm:hidden">
        <ToolIcon name={tool.icon} className="text-muted-foreground h-4 w-4 flex-shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-medium tracking-[-0.01em]">{tool.name}</h3>
            {tool.status === "coming-soon" ? (
              <span className="text-muted-foreground/60 font-mono text-[10px]">soon</span>
            ) : null}
          </div>
          <p className="text-muted-foreground mt-0.5 line-clamp-1 text-xs leading-relaxed">
            {tool.description}
          </p>
        </div>
        {favoriteButton}
      </div>

      {/* Desktop: card */}
      <div className="hidden p-4 sm:block md:p-5">
        <div className="flex items-start justify-between gap-3">
          <ToolIcon name={tool.icon} className="text-muted-foreground h-4 w-4" />
          {favoriteButton}
        </div>

        <h3 className="mt-3 text-sm font-medium tracking-[-0.01em]">{tool.name}</h3>
        <p className="text-muted-foreground mt-1.5 line-clamp-2 text-xs leading-relaxed">
          {tool.description}
        </p>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-muted-foreground font-mono text-[10px] tracking-[0.12em] uppercase">
            {categoryName}
          </span>
          {tool.status === "coming-soon" ? (
            <span className="text-muted-foreground/60 font-mono text-[10px]">soon</span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
