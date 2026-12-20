import type { Metadata } from "next";
import { AllToolsView } from "@/components/tools/all-tools-view";
import { tools } from "@/lib/tools/catalog";

export const metadata: Metadata = {
  title: "All Tools",
  description: `Browse all ${tools.length} GeekTools tools across PDF, image, developer, text, productivity, and utility categories.`,
};

export default function ToolsPage() {
  return (
    <main className="flex-1">
      <div className="mx-auto max-w-6xl border-b border-[#e5e5e5] px-4 pt-12 pb-6 md:px-6 md:pt-16 md:pb-8 dark:border-[#334155]">
        <p className="mb-2 text-xs font-medium tracking-wide text-[#707375] uppercase dark:text-[#94a3b8]">
          {tools.length} tools
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-[#333333] md:text-5xl dark:text-[#f1f5f9]">
          All tools
        </h1>
        <p className="mt-3 max-w-xl text-sm text-[#707375] dark:text-[#94a3b8]">
          Everything is free and runs in your browser. No uploads, no accounts.
        </p>
      </div>

      <AllToolsView />
    </main>
  );
}
