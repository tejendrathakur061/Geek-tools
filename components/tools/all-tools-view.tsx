"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import { categories } from "@/lib/tools/categories";
import { getToolsByCategory, searchTools } from "@/lib/tools/catalog";
import { ToolCard } from "./tool-card";

const pillClass =
  "rounded-md border border-[#eef0f6] dark:border-[#1e293b] bg-white dark:bg-[#131a2a] px-3 py-1.5 text-xs text-[#64748b] dark:text-[#94a3b8] hover:border-[#4f46e5] hover:text-[#4f46e5] transition-colors dark:hover:border-[#818cf8] dark:hover:text-[#818cf8]";
const gridClass = "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3";

export function AllToolsView() {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const search = query.trim();
  const results = useMemo(() => searchTools(query), [query]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable === true;

      if (event.key === "/" && !isTyping) {
        event.preventDefault();
        inputRef.current?.focus();
      }

      if (event.key === "Escape") {
        setQuery("");
        inputRef.current?.blur();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="mx-auto mt-6 max-w-6xl px-4 pb-20 md:px-6">
      <div className="relative">
        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748b] dark:text-[#94a3b8]" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search tools"
          placeholder="Search 35+ free tools…"
          className="h-10 w-full rounded-xl border border-[#eef0f6] bg-white pr-3 pl-9 text-sm text-[#0f172a] transition-all duration-150 placeholder:text-[#707375] focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/40 focus:outline-none dark:border-[#1e293b] dark:bg-[#131a2a] dark:text-[#94a3b8] dark:text-[#f1f5f9]"
        />
      </div>

      {search === "" ? (
        <div className="mt-4 flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() =>
              document.getElementById("all")?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
            className={pillClass}
          >
            All
          </button>
          {categories.map((category) => (
            <a key={category.id} href={`#${category.id}`} className={pillClass}>
              {category.name}
            </a>
          ))}
        </div>
      ) : null}

      {search === "" ? (
        <div id="all" className="scroll-mt-16">
          {categories.map((category) => {
            const categoryTools = getToolsByCategory(category.id);

            return (
              <section key={category.id} id={category.id} className="mt-10 scroll-mt-16 sm:mt-14">
                <div className="mb-4 flex items-center gap-3">
                  <span className="text-xs font-medium tracking-wide text-[#707375] uppercase dark:text-[#94a3b8]">
                    {category.name}
                  </span>
                  <div className="h-px flex-1 bg-[#eef0f6]" />
                  <span className="text-xs text-[#64748b] dark:text-[#94a3b8]/60">
                    {categoryTools.length} tools
                  </span>
                </div>

                <div className={gridClass}>
                  {categoryTools.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div>
          <h2 className="mt-10 text-base font-medium sm:mt-14">
            {results.length} {results.length === 1 ? "result" : "results"} for &ldquo;{search}
            &rdquo;
          </h2>

          {results.length > 0 ? (
            <div className={`${gridClass} mt-4`}>
              {results.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-start gap-3 rounded-xl border border-[#eef0f6] bg-white p-10 dark:border-[#1e293b] dark:bg-[#131a2a]">
              <p className="text-xs font-medium tracking-wide text-[#707375] uppercase dark:text-[#94a3b8]">
                No matches
              </p>
              <p className="text-sm text-[#64748b] dark:text-[#94a3b8]">
                Nothing in the catalog matches &ldquo;{search}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-sm text-[#4f46e5] underline underline-offset-4 transition-colors hover:text-[#4f46e5] dark:hover:text-[#818cf8]"
              >
                Clear search
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
