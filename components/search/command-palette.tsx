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
import { getToolBySlug, tools } from "@/lib/tools/registry";
import type { Tool } from "@/lib/tools/types";

function categoryName(tool: Tool) {
  return categories.find((category) => category.id === tool.category)?.name ?? tool.category;
}

const itemClasses =
  "text-foreground data-[selected=true]:bg-secondary flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm outline-none";
const headingClasses = "text-muted-foreground px-2 py-1.5 text-xs font-medium";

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
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/50 pt-[15vh]"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="bg-card border-line w-full max-w-xl overflow-hidden rounded-md border"
        onClick={(event) => event.stopPropagation()}
      >
        <Command label="Search tools" className="[&_[cmdk-group-heading]]:text-muted-foreground">
          <div className="border-border flex items-center gap-2 border-b px-3">
            <Search className="text-muted-foreground h-4 w-4 shrink-0" />
            <Command.Input
              autoFocus
              value={query}
              onValueChange={setQuery}
              placeholder="Search tools…"
              className="text-foreground placeholder:text-muted-foreground w-full bg-transparent py-3 text-sm outline-none"
            />
            <Kbd size="sm">Esc</Kbd>
          </div>

          <Command.List className="max-h-[60vh] overflow-y-auto p-2">
            <Command.Empty className="text-muted-foreground py-6 text-center text-sm">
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
                    <ToolIcon name={tool.icon} className="text-primary h-4 w-4 shrink-0" />
                    <span className="truncate">{tool.name}</span>
                    <span className="text-muted-foreground ml-auto shrink-0 text-xs">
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
              <Keyboard className="text-primary h-4 w-4 shrink-0" />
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
