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
      <div className="relative w-full overflow-hidden px-4 pt-20 pb-16 text-center md:px-6 md:pt-32 md:pb-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(to_right,var(--grid-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--grid-line)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_85%)] bg-[size:48px_48px] opacity-35 dark:opacity-50"
        />
        <div className="relative z-10 mx-auto max-w-6xl">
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

      <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
        <div className="mb-6 flex items-center gap-3">
          <span className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
            POPULAR
          </span>
          <div className="bg-line h-px flex-1" />
          <span className="text-muted-foreground/60 font-mono text-[10px]">01 / 04</span>
        </div>
        <h2 className="mb-8 text-2xl font-semibold tracking-tight">Most opened</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {getPopularTools().map((tool, index) => (
            <ToolCard key={tool.id} tool={toToolCardData(tool)} index={index} />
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

      <div className="border-line mx-auto max-w-6xl border-t px-4 py-12 md:px-6 md:py-16">
        <div className="mb-6 flex items-center gap-3">
          <span className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
            CATEGORIES
          </span>
          <div className="bg-line h-px flex-1" />
          <span className="text-muted-foreground/60 font-mono text-[10px]">02 / 04</span>
        </div>
        <h2 className="mb-8 text-2xl font-semibold tracking-tight">Browse by type</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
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

      <div className="border-line mx-auto max-w-6xl border-t px-4 py-20 md:px-6">
        <div className="mb-6 flex items-center gap-3">
          <span className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
            GEEKTOOLS
          </span>
          <div className="bg-line h-px flex-1" />
          <span className="text-muted-foreground/60 font-mono text-[10px]">04 / 04</span>
        </div>
        <p className="text-muted-foreground text-center font-mono text-xs">
          Built for people who work in the browser.
        </p>
      </div>
    </main>
  );
}
