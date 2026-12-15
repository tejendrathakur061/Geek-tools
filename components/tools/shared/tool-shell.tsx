import Link from "next/link";
import type { Tool } from "@/lib/tools/types";
import { categories } from "@/lib/tools/categories";
import { getToolsByCategory, toToolCardData } from "@/lib/tools/registry";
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
        <nav className="text-muted-foreground flex items-center gap-2 text-xs">
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <span className="text-muted-foreground/40">/</span>
          <Link href="/tools" className="hover:text-foreground">
            Tools
          </Link>
          <span className="text-muted-foreground/40">/</span>
          <span>{categoryName}</span>
          <span className="text-muted-foreground/40">/</span>
          <span className="text-foreground">{tool.name}</span>
        </nav>
      </div>

      <div className="border-line mx-auto mt-6 max-w-4xl border-b px-4 pb-10 md:px-6">
        <p className="text-muted-foreground font-mono text-[11px] tracking-[0.14em] uppercase">
          {categoryName}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] md:text-4xl">{tool.name}</h1>
        <p className="text-muted-foreground mt-3 max-w-2xl text-sm leading-relaxed md:text-base">
          {tool.description}
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-4xl px-4 md:px-6">{children}</div>

      {relatedTools.length > 0 ? (
        <section className="border-line mx-auto mt-14 max-w-4xl border-t px-4 py-14 md:px-6">
          <p className="text-muted-foreground font-mono text-[11px] tracking-[0.14em] uppercase">
            RELATED
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {relatedTools.map((item, index) => (
              <ToolCard key={item.id} tool={item} index={index} />
            ))}
          </div>
        </section>
      ) : null}

      <ToolFaq faqs={faqs} />
    </div>
  );
}
