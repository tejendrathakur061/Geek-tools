"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import { CategoryCard } from "@/components/tools/category-card";
import { ToolCard } from "@/components/tools/tool-card";
import { categories } from "@/lib/tools/categories";
import {
  getPopularTools,
  getToolsByCategory,
  toToolCardData,
  getToolBySlug,
} from "@/lib/tools/catalog";
import { useRecentlyUsed } from "@/lib/hooks/use-recently-used";

const quickPills = ["PDF", "Image", "Developer", "Text", "Productivity", "Utility"];

export default function Home() {
  const [rotatingWord, setRotatingWord] = useState("Nothing you don't.");

  useEffect(() => {
    const words = ["Nothing you don't.", "Made Simple.", "Done Fast.", "Always Free."];
    const interval = setInterval(() => {
      setRotatingWord((prev) => {
        const idx = words.indexOf(prev);
        return words[(idx + 1) % words.length];
      });
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const { recent } = useRecentlyUsed();
  const recentTools = recent
    .map((slug) => getToolBySlug(slug))
    .filter(Boolean)
    .slice(0, 3);

  const [activeTab, setActiveTab] = useState("all");
  const allTools = getPopularTools();
  const filteredTools =
    activeTab === "all" ? allTools : allTools.filter((t) => t.category === activeTab);

  const tabItems = [
    { id: "all", label: "All" },
    { id: "pdf", label: "PDF" },
    { id: "image", label: "Image" },
    { id: "developer", label: "Developer" },
    { id: "text", label: "Text" },
    { id: "productivity", label: "Productivity" },
    { id: "utility", label: "Utility" },
  ];

  return (
    <main className="flex-1">
      {/* ═══ HERO SECTION ═══ */}
      <section className="relative overflow-hidden bg-white py-12 text-center md:py-20 dark:bg-[#0b0f19]">
        {/* Soft radial glow */}
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden
          style={{
            background:
              "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(79,70,229,0.08) 0%, rgba(255,90,54,0.05) 40%, transparent 70%)",
          }}
        />
        {/* Floating accents */}
        <div className="pointer-events-none absolute inset-0 hidden sm:block" aria-hidden>
          <span className="absolute top-12 left-10 h-3 w-3 rounded-full bg-[#4f46e5] opacity-40" />
          <span className="absolute top-20 right-16 h-2 w-2 rounded-full bg-[#ff5a36] opacity-50" />
          <span className="absolute bottom-24 left-1/4 h-2.5 w-2.5 rounded-full bg-[#fbbf24] opacity-40" />
          <span className="absolute right-1/3 bottom-16 h-2 w-2 rounded-full bg-[#7c3aed] opacity-35" />
          <svg className="absolute top-8 left-24 h-5 w-5 opacity-40" viewBox="0 0 24 24">
            <polygon points="12,2 22,20 2,20" fill="#4f46e5" />
          </svg>
          <svg className="absolute top-16 right-24 h-6 w-6 opacity-35" viewBox="0 0 24 24">
            <polygon points="12,2 20,7 20,17 12,22 4,17 4,7" fill="#ff5a36" />
          </svg>
          <svg className="absolute bottom-12 left-16 h-4 w-4 opacity-35" viewBox="0 0 24 24">
            <polygon points="12,2 22,12 12,22 2,12" fill="#059669" />
          </svg>
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-4">
          {/* Eyebrow pill */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-[#4f46e5]/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#4f46e5] dark:bg-[#818cf8]/15 dark:text-[#818cf8]">
            <Sparkles className="h-3.5 w-3.5" />
            FREE · NO SIGNUP · 100% PRIVATE
          </div>

          <h1 className="text-4xl leading-tight font-extrabold tracking-tight text-[#0f172a] sm:text-5xl md:text-6xl dark:text-[#f8fafc]">
            The tools you need.{" "}
            <span className="mx-1 inline-block rounded-xl bg-[#ff5a36] px-3 py-1 text-white">
              {rotatingWord}
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-500 md:text-lg dark:text-slate-400">
            35+ browser-based utilities for PDFs, images, code, text, and files. Fast, private, and
            free.
          </p>

          {/* Big search bar */}
          <div className="mx-auto mt-8 max-w-2xl">
            <div className="flex items-center gap-2 rounded-full border border-[#eef0f6] bg-white p-2 pl-5 shadow-lg dark:border-slate-700 dark:bg-[#131a2a]">
              <Search className="h-5 w-5 flex-shrink-0 text-[#4f46e5]" />
              <input
                aria-label="Search tools"
                placeholder="Search 35+ free tools…"
                onFocus={(e) => {
                  e.currentTarget.blur();
                  window.dispatchEvent(new CustomEvent("geektools:open-command-palette"));
                }}
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("geektools:open-command-palette"))
                }
                className="flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 md:text-base dark:text-slate-200"
                readOnly
              />
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("geektools:open-command-palette"))
                }
                className="rounded-full bg-[#4f46e5] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4338ca] dark:bg-[#818cf8] dark:text-[#0b0f19] dark:hover:bg-[#6366f1]"
              >
                Search
              </button>
            </div>
          </div>

          {/* Quick category pills */}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {quickPills.map((pill) => (
              <Link
                key={pill}
                href={`/tools/${pill.toLowerCase()}`}
                className="rounded-full border border-[#eef0f6] bg-white px-4 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-[#4f46e5] hover:text-[#4f46e5] dark:border-slate-700 dark:bg-[#131a2a] dark:text-slate-300 dark:hover:border-[#818cf8] dark:hover:text-[#818cf8]"
              >
                {pill}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ RECENT TOOLS STRIP ═══ */}
      {recentTools.length > 0 && (
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 text-sm sm:px-6">
          <span className="font-medium text-slate-700 dark:text-slate-300">Recent:</span>
          {recentTools.map((tool) => (
            <Link
              key={tool!.id}
              href={`/tools/${tool!.category}/${tool!.slug}`}
              prefetch={false}
              className="rounded-full border border-[#4f46e5]/30 bg-[#f4f7ff] px-3 py-1 text-xs font-medium text-[#4f46e5] transition-colors hover:bg-[#4f46e5] hover:text-white dark:border-[#818cf8]/30 dark:bg-slate-800 dark:text-[#818cf8] dark:hover:bg-[#818cf8] dark:hover:text-[#0b0f19]"
            >
              {tool!.name}
            </Link>
          ))}
        </div>
      )}

      {/* ═══ SPLIT-COLOR CATEGORY CARDS ═══ */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {categories.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              toolCount={getToolsByCategory(cat.id).length}
            />
          ))}
        </div>
      </section>

      {/* ═══ POPULAR TOOLS ═══ */}
      <section className="mt-12 bg-[#f4f7ff] py-16 md:mt-16 md:py-20 dark:bg-slate-900/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold text-[#0f172a] md:text-4xl dark:text-[#f8fafc]">
              Most Loved Tools
            </h2>
            <p className="mt-2 text-sm text-slate-500 md:text-base dark:text-slate-400">
              Handpicked favorites. Free, fast, private.
            </p>
          </div>

          {/* Pill tab bar */}
          <div className="mt-8 flex justify-center px-4">
            <div className="no-scrollbar inline-flex flex-wrap items-center justify-center gap-1.5 overflow-x-auto rounded-full border border-[#eef0f6] bg-white p-2 shadow-[0_8px_30px_rgb(79,70,229,0.08)] dark:border-slate-700 dark:bg-[#131a2a]">
              {tabItems.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? "bg-[#4f46e5] text-white shadow-sm dark:bg-[#818cf8] dark:text-[#0b0f19]"
                      : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tool grid */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-4">
            {filteredTools.slice(0, 8).map((tool) => (
              <ToolCard key={tool.id} tool={toToolCardData(tool)} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS / TRUST STRIP ═══ */}
      <section className="bg-[#fff7f3] py-12 md:py-16 dark:bg-slate-900/40">
        <div className="mx-auto max-w-4xl px-4 md:px-6">
          <h2 className="mb-8 text-center text-2xl font-bold text-[#0f172a] md:text-3xl dark:text-[#f8fafc]">
            Why GeekTools?
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: "🔒",
                title: "No uploads",
                desc: "Your files never leave your device. Everything runs in your browser.",
              },
              {
                icon: "⚡",
                title: "No signup",
                desc: "Open a tool and use it instantly. No account required.",
              },
              {
                icon: "∞",
                title: "100% free",
                desc: "Every tool is free. No limits, no paywalls, no catches.",
              },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#4f46e5]/10 text-lg dark:bg-[#818cf8]/15">
                  {item.icon}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#0f172a] dark:text-[#f8fafc]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748b] dark:text-slate-400">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FREE TOOLS YOU'D USUALLY PAY FOR ═══ */}
      <section className="bg-white py-14 md:py-16 dark:bg-[#0b0f19]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="mb-2 text-center text-2xl font-bold text-[#0f172a] md:text-3xl dark:text-[#f8fafc]">
            More Free Tools
          </h2>
          <p className="mb-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Explore the full collection. All free, all private.
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-4">
            {getPopularTools()
              .slice(0, 8)
              .map((tool) => (
                <ToolCard key={tool.id} tool={toToolCardData(tool)} />
              ))}
          </div>
          <div className="mt-8 text-center">
            <Link
              href="/tools"
              className="inline-flex items-center gap-2 rounded-full bg-[#4f46e5] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4338ca] dark:bg-[#818cf8] dark:text-[#0b0f19] dark:hover:bg-[#6366f1]"
            >
              Browse all tools
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section className="bg-white py-12 dark:bg-[#0b0f19]">
        <div className="mx-auto max-w-3xl px-4 md:px-6">
          <h2 className="mb-6 text-center text-2xl font-bold text-[#0f172a] dark:text-[#f8fafc]">
            Help Center
          </h2>
          <div className="space-y-4">
            {[
              {
                q: "How do I use a tool?",
                a: "Select a tool from the categories and click its button. All processing happens in your browser.",
              },
              {
                q: "Is my data safe?",
                a: "Yes. All tools process data entirely in your browser. Nothing is uploaded to any server.",
              },
              {
                q: "Can I use tools on mobile?",
                a: "Yes. The interface adapts to mobile screens. Results can be downloaded or shared.",
              },
            ].map((faq) => (
              <details key={faq.q} className="border-b border-[#eef0f6] pb-4 dark:border-slate-700">
                <summary className="cursor-pointer text-sm font-medium text-[#0f172a] transition-colors hover:text-[#4f46e5] dark:text-[#f8fafc] dark:hover:text-[#818cf8]">
                  {faq.q}
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-[#64748b] dark:text-slate-400">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
