import Link from "next/link";
import type { Tool } from "@/lib/tools/types";
import { ToolIcon } from "@/components/tools/tool-icon";

export function ToolEmptyState({ tool }: { tool: Tool }) {
  return (
    <div className="border-line bg-card flex flex-col items-center gap-3 rounded-md border p-10 text-center md:p-14">
      <ToolIcon name={tool.icon} className="text-muted-foreground/50 h-5 w-5" />
      <p className="text-muted-foreground/70 font-mono text-xs tracking-[0.14em] uppercase">
        COMING SOON
      </p>
      <p className="text-muted-foreground max-w-sm text-sm">
        This tool ships in Phase {tool.phase}. The rest of the site is live.
      </p>
      <Link
        href="/tools"
        className="text-muted-foreground hover:text-foreground mt-2 text-xs underline underline-offset-4"
      >
        ← Back to all tools
      </Link>
    </div>
  );
}
