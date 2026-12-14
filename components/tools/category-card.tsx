import Link from "next/link";
import type { Category } from "@/lib/tools/types";
import { ToolIcon } from "./tool-icon";

const categoryIcons: Record<string, string> = {
  pdf: "FileText",
  image: "ImageIcon",
  developer: "Braces",
  text: "Type",
  productivity: "Calculator",
  utility: "Wrench",
};

export function CategoryCard({ category, toolCount }: { category: Category; toolCount: number }) {
  const iconName = categoryIcons[category.id] ?? "Wrench";

  return (
    <Link
      href={`/tools#${category.id}`}
      className="group bg-card hover:bg-secondary/40 border-line relative block rounded-md border transition-colors"
    >
      {/* Mobile: compact list row */}
      <div className="flex items-center gap-3 p-4 sm:hidden">
        <ToolIcon name={iconName} className="text-muted-foreground h-4 w-4 flex-shrink-0" />
        <span className="flex-1 text-sm font-medium tracking-[-0.01em]">{category.name}</span>
        <span className="text-muted-foreground font-mono text-[10px] tracking-[0.12em] uppercase">
          {toolCount} tools
        </span>
      </div>

      {/* Desktop: card */}
      <div className="hidden p-6 sm:block">
        <ToolIcon name={iconName} className="text-muted-foreground h-5 w-5" />
        <h3 className="mt-4 text-base font-medium tracking-[-0.01em]">{category.name}</h3>
        <p className="text-muted-foreground mt-1 line-clamp-2 text-xs leading-relaxed">
          {category.description}
        </p>
        <p className="text-muted-foreground mt-6 font-mono text-[10px] tracking-[0.12em] uppercase">
          {toolCount} TOOLS
        </p>
      </div>
    </Link>
  );
}
