"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { Category, Tool } from "@/lib/tools/types";
import { categories } from "@/lib/tools/categories";
import { getToolsByCategory, toToolCardData } from "@/lib/tools/catalog";
import { CategoryCard } from "./category-card";
import { ToolCard } from "./tool-card";

const pillBase =
  "inline-flex items-center justify-center h-9 px-4 rounded-full text-sm font-medium transition-colors";

export function CategoryPageView({ category, tools }: { category: Category; tools: Tool[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (term === "") return tools;
    return tools.filter(
      (t) =>
        t.name.toLowerCase().includes(term) ||
        t.description.toLowerCase().includes(term) ||
        t.keywords.some((k) => k.toLowerCase().includes(term)),
    );
  }, [query, tools]);

  const otherCategories = categories.filter((c) => c.id !== category.id);

  return (
    <div className="flex-1">
      {/* Breadcrumb */}
      <div className="mx-auto max-w-6xl px-4 pt-10 md:px-6">
        <nav className="flex items-center gap-2 text-xs text-[#64748b] dark:text-[#94a3b8]">
          <Link
            href="/"
            className="transition-colors hover:text-[#4f46e5] dark:hover:text-[#818cf8]"
          >
            Home
          </Link>
          <span className="text-[#eef0f6] dark:text-[#1e293b] dark:text-[#334155]">/</span>
          <Link
            href="/tools"
            className="transition-colors hover:text-[#4f46e5] dark:hover:text-[#818cf8]"
          >
            Tools
          </Link>
          <span className="text-[#eef0f6] dark:text-[#1e293b] dark:text-[#334155]">/</span>
          <span className="font-medium text-[#0f172a] dark:text-[#f8fafc]">{category.name}</span>
        </nav>
      </div>

      {/* Header */}
      <div className="mx-auto mt-6 max-w-6xl border-b border-[#eef0f6] px-4 pb-10 md:px-6 dark:border-[#1e293b]">
        <p className="font-mono text-[11px] tracking-[0.14em] text-[#4f46e5] uppercase dark:text-[#818cf8]">
          {tools.length} TOOLS
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#0f172a] md:text-5xl dark:text-[#f8fafc]">
          {category.name}
        </h1>
        <p className="mt-3 max-w-2xl text-base text-[#64748b] dark:text-[#94a3b8]">
          {category.description}
        </p>
      </div>

      {/* Category switcher tabs */}
      <div className="mx-auto mt-8 max-w-6xl px-4 md:px-6">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/tools/${cat.id}`}
              className={
                cat.id === category.id
                  ? `${pillBase} border border-[#f66213] bg-[#4f46e5] text-white dark:bg-[#818cf8]`
                  : `${pillBase} border border-[#eef0f6] bg-white text-[#64748b] hover:border-[#f66213] hover:text-[#4f46e5] dark:border-[#1e293b] dark:bg-[#131a2a] dark:text-[#94a3b8] dark:hover:text-[#818cf8]`
              }
            >
              {cat.id === "pdf"
                ? "PDF"
                : cat.id === "image"
                  ? "Image"
                  : cat.id === "developer"
                    ? "Developer"
                    : cat.id === "text"
                      ? "Text"
                      : cat.id === "productivity"
                        ? "Productivity"
                        : "Utility"}
            </Link>
          ))}
        </div>
      </div>

      {/* Search input */}
      <div className="mx-auto mt-6 max-w-6xl px-4 md:px-6">
        <div className="relative">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748b] dark:text-[#94a3b8]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={`Search ${category.name}`}
            placeholder={`Search ${category.name}…`}
            className="h-10 w-full rounded-xl border border-[#eef0f6] bg-white pr-3 pl-9 text-sm text-[#0f172a] transition-all duration-150 placeholder:text-[#64748b] focus:border-[#f66213] focus:ring-2 focus:ring-[#f66213]/40 focus:outline-none dark:border-[#1e293b] dark:bg-[#131a2a] dark:text-[#f8fafc] dark:placeholder:text-[#94a3b8]"
          />
        </div>
      </div>

      {/* Tool grid */}
      <div className="mx-auto mt-8 max-w-6xl px-4 pb-16 md:px-6">
        {filtered.length === 0 ? (
          <div className="py-12 text-center sm:py-16">
            <p className="text-sm text-[#64748b] dark:text-[#94a3b8]">
              No {category.name.toLowerCase()} tools match &quot;{query}&quot;
            </p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-3 text-sm font-medium text-[#4f46e5] transition-colors hover:text-[#4338ca] dark:text-[#818cf8] dark:hover:text-[#6366f1]"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((tool) => (
              <ToolCard key={tool.id} tool={toToolCardData(tool)} />
            ))}
          </div>
        )}
      </div>

      {/* Related categories */}
      <div className="mx-auto max-w-6xl border-t border-[#eef0f6] px-4 pt-10 pb-16 md:px-6 dark:border-[#1e293b]">
        <h2 className="mb-4 text-lg font-semibold tracking-tight text-[#0f172a] dark:text-[#f8fafc]">
          Other categories
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {otherCategories.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              toolCount={getToolsByCategory(cat.id).length}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
