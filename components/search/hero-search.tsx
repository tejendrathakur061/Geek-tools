"use client";

import { Search } from "lucide-react";
import { Kbd } from "@/components/ui/kbd";
import { OPEN_COMMAND_PALETTE_EVENT } from "./command-palette-provider";

export function HeroSearch() {
  const openPalette = () => {
    window.dispatchEvent(new CustomEvent(OPEN_COMMAND_PALETTE_EVENT));
  };

  return (
    <div className="border-border bg-card focus-within:border-line-strong flex h-11 w-full items-center gap-3 rounded-md border px-4 transition-colors md:w-[420px]">
      <Search className="text-muted-foreground h-4 w-4 shrink-0" />
      <input
        aria-label="Search tools"
        placeholder="Search tools…"
        onFocus={(event) => {
          openPalette();
          event.currentTarget.blur();
        }}
        onClick={openPalette}
        className="text-foreground placeholder:text-muted-foreground flex-1 bg-transparent text-sm outline-none"
      />
      <Kbd size="sm">⌘K</Kbd>
    </div>
  );
}
