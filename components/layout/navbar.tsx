"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  Calculator,
  ChevronDown,
  Code,
  FileText,
  Image as ImageIcon,
  Keyboard,
  Layers,
  Menu,
  Search,
  Sparkles,
  Type,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Kbd } from "@/components/ui/kbd";
import { ToolIcon } from "@/components/tools/tool-icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { OPEN_COMMAND_PALETTE_EVENT } from "@/components/search/command-palette-provider";
import { OPEN_SHORTCUTS_DIALOG_EVENT } from "@/components/layout/shortcuts-dialog";
import { categories } from "@/lib/tools/categories";
import { getPopularTools, getToolsByCategory } from "@/lib/tools/catalog";
import type { ToolCategoryId } from "@/lib/tools/types";

const categoryIcons: Record<ToolCategoryId, LucideIcon> = {
  pdf: FileText,
  image: ImageIcon,
  developer: Code,
  text: Type,
  productivity: Calculator,
  utility: Wrench,
};

const categoryLabels: Record<ToolCategoryId, string> = {
  pdf: "PDF",
  image: "Image",
  developer: "Developer",
  text: "Text",
  productivity: "Productivity",
  utility: "Utilities",
};

const popularTools = getPopularTools().slice(0, 6);

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const openPalette = () => {
    window.dispatchEvent(new CustomEvent(OPEN_COMMAND_PALETTE_EVENT));
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-[#0b0f19]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 md:px-6">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="GeekTools home">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#4f46e5] to-[#7c3aed] shadow-sm">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight">
            <span className="text-[#0f172a] dark:text-[#f8fafc]">Geek</span>
            <span className="text-[#4f46e5] dark:text-[#818cf8]">Tools</span>
          </span>
        </Link>

        {/* Center nav — category mega dropdowns */}
        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Tool categories">
          {categories.map((cat) => {
            const catTools = getToolsByCategory(cat.id);
            const CategoryIcon = categoryIcons[cat.id] ?? Wrench;
            const active = isActive(`/tools/${cat.id}`);

            return (
              <DropdownMenu key={cat.id}>
                <DropdownMenuTrigger
                  className={cn(
                    "flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-700 transition-colors outline-none hover:bg-indigo-50 hover:text-[#4f46e5] focus-visible:ring-2 focus-visible:ring-[#4f46e5]/40 data-[popup-open]:bg-indigo-50 data-[popup-open]:text-[#4f46e5] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-[#818cf8] dark:data-[popup-open]:bg-slate-800 dark:data-[popup-open]:text-[#818cf8]",
                    active && "text-[#4f46e5] dark:text-[#818cf8]",
                  )}
                >
                  <CategoryIcon className="h-4 w-4" />
                  {categoryLabels[cat.id]}
                  <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                </DropdownMenuTrigger>
                <DropdownMenuContent sideOffset={10} className="w-[min(92vw,32rem)] p-2">
                  <div className="flex items-center justify-between gap-2 px-2 py-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                    <span>{cat.name}</span>
                    <span className="font-normal tracking-normal normal-case">
                      {catTools.length} tools
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-0.5">
                    {catTools.map((tool) => (
                      <DropdownMenuItem
                        key={tool.slug}
                        render={
                          <Link href={`/tools/${tool.category}/${tool.slug}`} prefetch={false} />
                        }
                        className="cursor-pointer px-2 py-1.5 text-slate-700 dark:text-slate-200"
                      >
                        <ToolIcon
                          name={tool.icon}
                          className="h-4 w-4 shrink-0 text-[#4f46e5] dark:text-[#818cf8]"
                        />
                        <span className="truncate">{tool.name}</span>
                      </DropdownMenuItem>
                    ))}
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    render={<Link href={`/tools/${cat.id}`} />}
                    className="cursor-pointer px-2 py-1.5 font-semibold text-[#4f46e5] dark:text-[#818cf8]"
                  >
                    <Layers className="h-4 w-4 shrink-0" />
                    <span>All {cat.name}</span>
                    <ArrowRight className="ml-auto h-4 w-4 shrink-0" />
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            );
          })}
        </nav>

        {/* Right side */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent(OPEN_SHORTCUTS_DIALOG_EVENT))}
            className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#4f46e5] md:inline-flex dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-[#818cf8]"
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
          >
            <Keyboard className="h-4 w-4" />
          </button>
          <ThemeToggle />
          {/* Compact search */}
          <button
            type="button"
            onClick={openPalette}
            aria-label="Search tools"
            className="hidden h-9 w-48 cursor-pointer items-center gap-2 rounded-lg bg-slate-100 px-3 text-sm text-slate-500 transition-colors hover:bg-slate-200 md:flex dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
          >
            <Search className="h-4 w-4 shrink-0" />
            <span className="flex-1 text-left">Search…</span>
            <Kbd size="sm">⌘K</Kbd>
          </button>
          <Link
            href="/tools"
            className={cn(
              "inline-flex h-9 items-center rounded-full bg-[#4f46e5] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#4338ca] dark:bg-[#818cf8] dark:text-[#0b0f19] dark:hover:bg-[#6366f1]",
              isActive("/tools") &&
                pathname === "/tools" &&
                "ring-2 ring-[#4f46e5]/30 ring-offset-2",
            )}
          >
            All Tools
          </Link>
          {/* Mobile hamburger */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" />
              }
            >
              <Menu className="h-4 w-4" />
            </SheetTrigger>
            <SheetContent side="right" className="overflow-y-auto">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <div className="px-4 pb-6">
                <button
                  type="button"
                  onClick={() => {
                    openPalette();
                    setOpen(false);
                  }}
                  className="flex h-10 w-full cursor-pointer items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-500 transition-colors hover:border-[#4f46e5] hover:text-[#4f46e5] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                >
                  <Search className="h-4 w-4 shrink-0" />
                  <span className="flex-1 text-left">Search tools…</span>
                  <Kbd size="sm">⌘K</Kbd>
                </button>

                <p className="mt-5 px-1 text-xs font-semibold tracking-wide text-slate-400 uppercase">
                  Categories
                </p>
                <nav className="mt-1 flex flex-col" aria-label="Mobile categories">
                  {categories.map((cat) => {
                    const CategoryIcon = categoryIcons[cat.id] ?? Wrench;
                    return (
                      <Link
                        key={cat.id}
                        href={`/tools/${cat.id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between border-b border-slate-100 py-3 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300"
                      >
                        <span className="flex items-center gap-2">
                          <CategoryIcon className="h-4 w-4 text-[#4f46e5] dark:text-[#818cf8]" />
                          {cat.name}
                        </span>
                        <span className="text-xs text-slate-400">
                          {getToolsByCategory(cat.id).length}
                        </span>
                      </Link>
                    );
                  })}
                </nav>

                <p className="mt-5 px-1 text-xs font-semibold tracking-wide text-slate-400 uppercase">
                  Popular tools
                </p>
                <div className="mt-1 grid grid-cols-1 gap-0.5">
                  {popularTools.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={`/tools/${tool.category}/${tool.slug}`}
                      prefetch={false}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 rounded-md px-1 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <ToolIcon
                        name={tool.icon}
                        className="h-4 w-4 shrink-0 text-[#4f46e5] dark:text-[#818cf8]"
                      />
                      <span className="truncate">{tool.name}</span>
                    </Link>
                  ))}
                </div>

                <nav className="mt-5 flex flex-col" aria-label="More links">
                  <Link
                    href="/tools"
                    onClick={() => setOpen(false)}
                    className="border-b border-slate-100 py-3 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300"
                  >
                    All Tools
                  </Link>
                  <Link
                    href="/about"
                    onClick={() => setOpen(false)}
                    className="border-b border-slate-100 py-3 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300"
                  >
                    About
                  </Link>
                  <Link
                    href="/contact"
                    onClick={() => setOpen(false)}
                    className="border-b border-slate-100 py-3 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300"
                  >
                    Contact
                  </Link>
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
