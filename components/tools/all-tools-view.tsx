"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import { categories } from "@/lib/tools/categories";
import { getToolsByCategory, searchTools } from "@/lib/tools/registry";
import { ToolCard } from "./tool-card";

const pillClass =
  "text-xs px-2.5 py-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors";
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
        <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search tools"
          placeholder="Search tools…"
          className="border-line bg-card placeholder:text-muted-foreground focus:border-line-strong focus-visible:ring-ring h-10 w-full rounded-md border pr-3 pl-9 text-sm focus:outline-none focus-visible:ring-2"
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
                  <span className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
                    {category.name}
                  </span>
                  <div className="bg-line h-px flex-1" />
                  <span className="text-muted-foreground/60 font-mono text-[10px]">
                    {categoryTools.length} tools
                  </span>
                </div>

                <div className={gridClass}>
                  {categoryTools.map((tool, index) => (
                    <ToolCard key={tool.id} tool={tool} index={index} />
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
              {results.map((tool, index) => (
                <ToolCard key={tool.id} tool={tool} index={index} />
              ))}
            </div>
          ) : (
            <div className="border-line mt-4 flex flex-col items-start gap-3 rounded-md border p-10">
              <p className="text-muted-foreground font-mono text-[11px] tracking-[0.14em] uppercase">
                NO MATCHES
              </p>
              <p className="text-muted-foreground text-sm">
                Nothing in the catalog matches &ldquo;{search}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-foreground text-sm underline underline-offset-4"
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
