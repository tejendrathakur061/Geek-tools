"use client";

import Link from "next/link";
import { useState } from "react";
import { Keyboard, Menu, Search } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { OPEN_COMMAND_PALETTE_EVENT } from "@/components/search/command-palette-provider";
import { OPEN_SHORTCUTS_DIALOG_EVENT } from "@/components/layout/shortcuts-dialog";

const navItems = [
  { label: "Tools", href: "/tools" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  const openPalette = () => {
    window.dispatchEvent(new CustomEvent(OPEN_COMMAND_PALETTE_EVENT));
  };

  return (
    <header className="bg-background border-line sticky top-0 z-50 border-b">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-xl font-bold tracking-[-0.02em]">
            GeekTools<span className="text-primary">.</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-muted-foreground hover:text-foreground hover:bg-secondary/60 rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            onClick={() => window.dispatchEvent(new CustomEvent(OPEN_SHORTCUTS_DIALOG_EVENT))}
            className="text-muted-foreground hover:text-foreground hidden md:inline-flex"
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
          >
            <Keyboard className="h-4 w-4" />
          </Button>
          <button
            type="button"
            onClick={openPalette}
            aria-label="Search tools"
            className="border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50 flex h-9 items-center gap-2 rounded-md border px-2.5 text-xs transition-colors"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search</span>
            <Kbd size="sm">⌘K</Kbd>
          </button>

          <ThemeToggle />

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" />
              }
            >
              <Menu className="h-4 w-4" />
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>

              <div className="px-4">
                <button
                  type="button"
                  onClick={() => {
                    openPalette();
                    setOpen(false);
                  }}
                  className="border-line bg-card text-muted-foreground hover:text-foreground flex h-10 w-full items-center gap-2 rounded-md border px-3 text-sm transition-colors"
                >
                  <Search className="h-4 w-4 shrink-0" />
                  <span className="flex-1 text-left">Search tools…</span>
                  <Kbd size="sm">⌘K</Kbd>
                </button>

                <nav className="mt-4 flex flex-col">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="text-foreground border-line border-b py-3 text-sm"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
