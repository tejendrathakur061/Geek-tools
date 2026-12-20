import Link from "next/link";
import type { Tool } from "@/lib/tools/types";
import { categories } from "@/lib/tools/categories";
import { getToolsByCategory, toToolCardData } from "@/lib/tools/catalog";
import { ToolCard } from "@/components/tools/tool-card";
import { ToolFaq } from "./tool-faq";

export function ToolShell({ tool, children }: { tool: Tool; children: React.ReactNode }) {
  const category = categories.find((item) => item.id === tool.category);
  const categoryName = category?.name ?? tool.category;
  const relatedTools = getToolsByCategory(tool.category)
    .filter((item) => item.slug !== tool.slug)
    .slice(0, 3)
    .map(toToolCardData);
  const faqs = tool.faqs ?? [];

  return (
    <div className="flex-1">
      <div className="mx-auto max-w-4xl px-4 pt-10 md:px-6">
        <nav className="flex items-center gap-2 text-xs text-[#64748b] dark:text-[#94a3b8]">
          <Link
            href="/"
            className="transition-colors hover:text-[#4f46e5] dark:hover:text-[#818cf8]"
          >
            Home
          </Link>
          <span className="text-[#eef0f6] dark:text-[#1e293b]">/</span>
          <Link
            href="/tools"
            className="transition-colors hover:text-[#4f46e5] dark:hover:text-[#818cf8]"
          >
            Tools
          </Link>
          <span className="text-[#eef0f6] dark:text-[#1e293b] dark:text-[#334155]">/</span>
          <Link
            href={`/tools/${tool.category}`}
            className="transition-colors hover:text-[#4f46e5] dark:hover:text-[#818cf8]"
          >
            {categoryName}
          </Link>
          <span className="text-[#eef0f6] dark:text-[#1e293b]">/</span>
          <span className="font-medium text-[#0f172a] dark:text-[#f8fafc]">{tool.name}</span>
        </nav>
      </div>

      <div className="mx-auto mt-6 max-w-4xl border-b border-[#eef0f6] px-4 pb-10 md:px-6 dark:border-[#1e293b]">
        <p className="mb-2 text-xs font-medium tracking-wide text-[#64748b] uppercase dark:text-[#94a3b8]">
          {categoryName}
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-[#0f172a] md:text-4xl dark:text-[#f8fafc]">
          {tool.name}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#64748b] md:text-base dark:text-[#94a3b8]">
          {tool.description}
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-4xl px-4 md:px-6">{children}</div>

      {relatedTools.length > 0 ? (
        <section className="mx-auto mt-14 max-w-4xl border-t border-[#eef0f6] px-4 py-14 md:px-6 dark:border-[#1e293b]">
          <p className="mb-4 text-xs font-medium tracking-wide text-[#64748b] uppercase dark:text-[#94a3b8]">
            Related tools
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {relatedTools.map((item) => (
              <ToolCard key={item.id} tool={item} />
            ))}
          </div>
        </section>
      ) : null}

      <ToolFaq faqs={faqs} />
    </div>
  );
}
