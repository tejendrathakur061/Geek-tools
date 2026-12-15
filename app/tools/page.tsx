import type { Metadata } from "next";
import { AllToolsView } from "@/components/tools/all-tools-view";
import { tools } from "@/lib/tools/registry";

export const metadata: Metadata = {
  title: "All Tools",
  description: `Browse all ${tools.length} GeekTools tools across PDF, image, developer, text, productivity, and utility categories.`,
};

export default function ToolsPage() {
  return (
    <main className="flex-1">
      <div className="border-line mx-auto max-w-6xl border-b px-4 pt-12 pb-6 md:px-6 md:pt-16 md:pb-8">
        <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
          {tools.length} TOOLS
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.03em] md:text-5xl">All tools</h1>
        <p className="text-muted-foreground mt-3 max-w-xl text-sm">
          Everything is free and runs in your browser. No uploads, no accounts.
        </p>
      </div>

      <AllToolsView />
    </main>
  );
}
