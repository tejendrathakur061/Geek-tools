import Link from "next/link";
import type { Category } from "@/lib/tools/types";
import { ToolIcon } from "./tool-icon";

const categoryColors: Record<string, { bg: string; tint: string; subtitle: string }> = {
  pdf: { bg: "#E11D48", tint: "#FFE4E6", subtitle: "PDF made easy" },
  image: { bg: "#7C3AED", tint: "#EDE9FE", subtitle: "Edit and optimize" },
  developer: { bg: "#2563EB", tint: "#DBEAFE", subtitle: "For developers" },
  text: { bg: "#059669", tint: "#D1FAE5", subtitle: "Text processing" },
  productivity: { bg: "#EA580C", tint: "#FFEDD5", subtitle: "Boost productivity" },
  utility: { bg: "#DB2777", tint: "#FCE7F3", subtitle: "Handy utilities" },
};

const categoryIcons: Record<string, string> = {
  pdf: "FileText",
  image: "ImageIcon",
  developer: "Braces",
  text: "Type",
  productivity: "Calculator",
  utility: "Wrench",
};

const featuredTools: Record<string, string> = {
  pdf: "Merge PDF",
  image: "Image Compressor",
  developer: "JSON Formatter",
  text: "Word Counter",
  productivity: "Scientific Calculator",
  utility: "Password Generator",
};

const featuredSlugs: Record<string, string> = {
  pdf: "pdf-merge",
  image: "image-compressor",
  developer: "json-formatter",
  text: "word-counter",
  productivity: "scientific-calculator",
  utility: "password-generator",
};

export function CategoryCard({ category, toolCount }: { category: Category; toolCount: number }) {
  const color = categoryColors[category.id] ?? {
    bg: "#4F46E5",
    tint: "#F4F7FF",
    subtitle: "Tools",
  };
  const iconName = categoryIcons[category.id] ?? "Wrench";
  const featured = featuredTools[category.id] ?? "Explore";
  const featuredSlug = featuredSlugs[category.id];

  return (
    <Link
      href={`/tools/${category.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl text-white shadow-md transition-transform duration-200 hover:-translate-y-1"
      style={{ backgroundColor: color.bg }}
    >
      {/* Colored top section */}
      <div className="flex flex-1 flex-col justify-between p-5" style={{ minHeight: 150 }}>
        <div className="flex items-center justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
            <ToolIcon name={iconName} className="h-5 w-5 text-white" />
          </div>
          <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-medium">
            {toolCount} tools
          </span>
        </div>
        <div className="mt-4">
          <h3 className="text-lg font-bold">{category.name}</h3>
          <div className="mt-1 flex items-center justify-between text-xs font-medium text-white/90">
            <span>{color.subtitle}</span>
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
      {/* White footer */}
      <div className="flex items-center justify-between bg-white px-4 py-3 text-xs dark:bg-slate-800">
        <span className="text-slate-400 dark:text-slate-500">Featured Tool :</span>
        {featuredSlug ? (
          <Link
            href={`/tools/${category.id}/${featuredSlug}`}
            prefetch={false}
            className="font-semibold"
            style={{ color: color.bg }}
            onClick={(e) => e.stopPropagation()}
          >
            {featured}
          </Link>
        ) : (
          <span className="font-semibold" style={{ color: color.bg }}>
            {featured}
          </span>
        )}
      </div>
    </Link>
  );
}
