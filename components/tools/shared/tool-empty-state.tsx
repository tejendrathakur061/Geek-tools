import Link from "next/link";
import type { Tool } from "@/lib/tools/types";
import { ToolIcon } from "@/components/tools/tool-icon";

export function ToolEmptyState({ tool }: { tool: Tool }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-[#e5e5e5] bg-white p-10 text-center md:p-14 dark:border-[#334155] dark:bg-[#0f172a]">
      <ToolIcon name={tool.icon} className="h-5 w-5 text-[#707375] dark:text-[#94a3b8]/50" />
      <p className="text-xs font-medium tracking-wide text-[#707375] uppercase dark:text-[#94a3b8]/70">
        Coming soon
      </p>
      <p className="max-w-sm text-sm text-[#707375] dark:text-[#94a3b8]">
        This tool is on the way. Check back soon.
      </p>
      <Link
        href="/tools"
        className="mt-2 text-xs text-[#1a8fe3] underline underline-offset-4 transition-colors hover:text-[#f66213]"
      >
        ← Back to all tools
      </Link>
    </div>
  );
}
