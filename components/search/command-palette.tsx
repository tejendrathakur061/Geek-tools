"use client";

import { Command } from "cmdk";
import { Keyboard, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ToolIcon } from "@/components/tools/tool-icon";
import { Kbd } from "@/components/ui/kbd";
import { OPEN_SHORTCUTS_DIALOG_EVENT } from "@/components/layout/shortcuts-dialog";
import { useRecentlyUsed } from "@/lib/hooks/use-recently-used";
import { categories } from "@/lib/tools/categories";
import { getToolBySlug, tools } from "@/lib/tools/catalog";
import type { Tool } from "@/lib/tools/types";

function categoryName(tool: Tool) {
  return categories.find((category) => category.id === tool.category)?.name ?? tool.category;
}

const itemClasses =
  "flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm text-[#333333] dark:text-[#f1f5f9] outline-none data-[selected=true]:bg-[#eff7fd] dark:bg-[#1e3a5f]";
const headingClasses = "px-2 py-1.5 text-xs font-medium text-[#707375] dark:text-[#94a3b8]";

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const { recent } = useRecentlyUsed();

  useEffect(() => {
    if (!open) {
      setQuery("");
    }
  }, [open]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const recentTools = recent
    .map((slug) => getToolBySlug(slug))
    .filter((tool): tool is Tool => Boolean(tool))
    .slice(0, 3);

  const selectTool = (tool: Tool) => {
    onClose();
    router.push(`/tools/${tool.category}/${tool.slug}`);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/50 px-2 pt-[10vh] sm:px-0 sm:pt-[15vh]"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="mx-4 w-full max-w-xl overflow-hidden rounded-xl border border-[#e5e5e5] bg-white dark:border-[#334155] dark:bg-[#0f172a]"
        onClick={(event) => event.stopPropagation()}
      >
        <Command label="Search tools" className="[&_[cmdk-group-heading]]:text-muted-foreground">
          <div className="flex items-center gap-2 border-b border-[#e5e5e5] px-3 dark:border-[#334155]">
            <Search className="h-4 w-4 shrink-0 text-[#707375] dark:text-[#94a3b8]" />
            <Command.Input
              autoFocus
              value={query}
              onValueChange={setQuery}
              placeholder="Search tools…"
              className="w-full bg-transparent py-3 text-sm text-[#333333] outline-none placeholder:text-[#707375] dark:text-[#94a3b8] dark:text-[#f1f5f9]"
            />
            <Kbd size="sm">Esc</Kbd>
          </div>

          <Command.List className="max-h-[60vh] overflow-y-auto p-2">
            <Command.Empty className="py-6 text-center text-sm text-[#707375] dark:text-[#94a3b8]">
              No tools found.
            </Command.Empty>

            {query === "" && recentTools.length > 0 ? (
              <Command.Group heading="Recent" className={headingClasses}>
                {recentTools.map((tool) => (
                  <Command.Item
                    key={`recent-${tool.slug}`}
                    value={`${tool.name} ${tool.keywords.join(" ")}`}
                    onSelect={() => selectTool(tool)}
                    className={itemClasses}
                  >
                    <ToolIcon name={tool.icon} className="h-4 w-4 shrink-0 text-[#f66213]" />
                    <span className="truncate">{tool.name}</span>
                    <span className="ml-auto shrink-0 text-xs text-[#707375] dark:text-[#94a3b8]">
                      {categoryName(tool)}
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>
            ) : null}

            <Command.Group heading="Tools" className={headingClasses}>
              {tools.map((tool) => (
                <Command.Item
                  key={tool.slug}
                  value={`${tool.name} ${tool.keywords.join(" ")}`}
                  onSelect={() => selectTool(tool)}
                  className={itemClasses}
                >
                  <ToolIcon name={tool.icon} className="text-primary h-4 w-4 shrink-0" />
                  <span className="truncate">{tool.name}</span>
                  <span className="text-muted-foreground ml-auto shrink-0 text-xs">
                    {categoryName(tool)}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Item
              value="Keyboard shortcuts ?"
              onSelect={() => {
                onClose();
                window.dispatchEvent(new CustomEvent(OPEN_SHORTCUTS_DIALOG_EVENT));
              }}
              className={itemClasses}
            >
              <Keyboard className="h-4 w-4 shrink-0 text-[#f66213]" />
              <span className="truncate">Keyboard shortcuts</span>
              <Kbd size="sm" className="ml-auto">
                ?
              </Kbd>
            </Command.Item>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
