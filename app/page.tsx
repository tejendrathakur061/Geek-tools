import Link from "next/link";
import { CategoryCard } from "@/components/tools/category-card";
import { RecentlyUsedSection } from "@/components/tools/recently-used-section";
import { ToolCard } from "@/components/tools/tool-card";
import { HeroSearch } from "@/components/search/hero-search";
import { categories } from "@/lib/tools/categories";
import { getPopularTools, getToolsByCategory, toToolCardData, tools } from "@/lib/tools/registry";

export default function Home() {
  return (
    <main className="flex-1">
      <div className="relative mx-auto max-w-6xl overflow-hidden px-6 pt-20 pb-16 text-center md:pt-32 md:pb-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(to_right,var(--grid-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--grid-line)_1px,transparent_1px)] bg-[size:48px_48px] opacity-35 dark:opacity-50"
        />
        <div className="relative z-10">
          <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
            {tools.length} tools · 0 uploads
          </p>
          <h1 className="mt-4 text-5xl leading-[0.98] font-semibold tracking-[-0.03em] md:text-7xl">
            The tools you need.
            <br />
            <span className="text-muted-foreground">Nothing you don&apos;t.</span>
          </h1>
          <p className="text-muted-foreground mx-auto mt-6 max-w-xl text-base leading-relaxed md:text-lg">
            Fast, private, browser-based utilities for PDFs, images, code, text, and files. Nothing
            leaves your device.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
            <HeroSearch />
            <Link
              href="/tools"
              className="text-foreground text-sm font-medium underline-offset-4 hover:underline"
            >
              Browse all {tools.length} tools →
            </Link>
          </div>
          <p className="text-muted-foreground mt-10 font-mono text-xs">
            No accounts · No tracking · No file uploads
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-16">
        <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
          POPULAR
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">Most opened</h2>
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {getPopularTools().map((tool) => (
            <ToolCard key={tool.id} tool={toToolCardData(tool)} />
          ))}
        </div>
        <div className="mt-6 flex justify-end">
          <Link
            href="/tools"
            className="text-muted-foreground hover:text-foreground text-sm transition-colors"
          >
            View all {tools.length} tools →
          </Link>
        </div>
      </div>

      <div className="border-line mx-auto max-w-6xl border-t px-6 py-16">
        <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
          CATEGORIES
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">Browse by type</h2>
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              toolCount={getToolsByCategory(category.id).length}
            />
          ))}
        </div>
      </div>

      <RecentlyUsedSection />

      <div className="border-line mx-auto max-w-6xl border-t px-6 py-20 text-center">
        <p className="text-muted-foreground font-mono text-xs">
          Built for people who work in the browser.
        </p>
      </div>
    </main>
  );
}
