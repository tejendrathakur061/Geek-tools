"use client";

import Link from "next/link";
import { ToolIcon } from "./tool-icon";

import type { ToolCardData } from "@/lib/tools/types";

const categoryPastel: Record<string, { bg: string; text: string }> = {
  pdf: { bg: "bg-rose-50", text: "text-rose-600" },
  image: { bg: "bg-violet-50", text: "text-violet-600" },
  developer: { bg: "bg-blue-50", text: "text-blue-600" },
  text: { bg: "bg-emerald-50", text: "text-emerald-600" },
  productivity: { bg: "bg-orange-50", text: "text-orange-600" },
  utility: { bg: "bg-pink-50", text: "text-pink-600" },
};

const categoryLabelColor: Record<string, string> = {
  pdf: "text-rose-500",
  image: "text-violet-500",
  developer: "text-blue-500",
  text: "text-emerald-500",
  productivity: "text-orange-500",
  utility: "text-pink-500",
};

export function ToolCard({ tool }: { tool: ToolCardData }) {
  const pastel = categoryPastel[tool.category] ?? { bg: "bg-indigo-50", text: "text-indigo-600" };
  const labelColor = categoryLabelColor[tool.category] ?? "text-indigo-500";

  return (
    <Link
      href={`/tools/${tool.category}/${tool.slug}`}
      prefetch={false}
      className="group flex flex-col justify-between rounded-2xl border border-[#eef0f6] bg-white p-5 shadow-sm transition-all hover:border-[#4f46e5]/30 hover:shadow-md dark:border-slate-700 dark:bg-[#131a2a] dark:hover:border-[#818cf8]/40"
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ${pastel.bg} ${pastel.text} dark:bg-slate-700 dark:text-slate-300`}
        >
          <ToolIcon name={tool.icon} className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-base leading-snug font-bold text-slate-900 transition-colors group-hover:text-[#4f46e5] dark:text-white dark:group-hover:text-[#818cf8]">
            {tool.name}
          </h3>
          <p className={`mt-0.5 text-xs font-medium ${labelColor} dark:text-slate-400`}>
            {tool.category.charAt(0).toUpperCase() + tool.category.slice(1)} Tools
          </p>
        </div>
      </div>
      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        {tool.description}
      </p>
    </Link>
  );
}
