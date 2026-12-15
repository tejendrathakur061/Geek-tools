"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Kbd } from "@/components/ui/kbd";

export const OPEN_SHORTCUTS_DIALOG_EVENT = "geektools:open-shortcuts-dialog";

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") return true;
  return target.isContentEditable;
}

type ShortcutRow =
  | { action: string; kind?: "alternatives"; variants: string[][] }
  | { action: string; kind: "sequence"; sequence: string[] };

function KeyChord({ keys }: { keys: string[] }) {
  return (
    <span className="inline-flex items-center gap-1">
      {keys.map((key, index) => (
        <Kbd key={`${key}-${index}`}>{key}</Kbd>
      ))}
    </span>
  );
}

function KeyCombo({ row }: { row: ShortcutRow }) {
  if (row.kind === "sequence") {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {row.sequence.map((key, index) => (
          <span key={`${key}-${index}`} className="inline-flex items-center gap-1.5">
            {index > 0 ? <span className="text-muted-foreground text-[11px]">then</span> : null}
            <Kbd>{key}</Kbd>
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {row.variants.map((chord, index) => (
        <span key={index} className="inline-flex items-center gap-1.5">
          {index > 0 ? <span className="text-muted-foreground/70 text-xs">/</span> : null}
          <KeyChord keys={chord} />
        </span>
      ))}
    </div>
  );
}

const globalShortcuts: ShortcutRow[] = [
  {
    action: "Quick search",
    variants: [
      ["⌘", "K"],
      ["Ctrl", "K"],
    ],
  },
  { action: "Show shortcuts", variants: [["?"]] },
  { action: "Close dialog or palette", variants: [["Esc"]] },
];

const toolShortcuts: ShortcutRow[] = [
  {
    action: "Copy output",
    variants: [
      ["⌘", "⇧", "C"],
      ["Ctrl", "Shift", "C"],
    ],
  },
  {
    action: "Download result",
    variants: [
      ["⌘", "S"],
      ["Ctrl", "S"],
    ],
  },
  {
    action: "Reset tool",
    variants: [
      ["⌘", "⇧", "R"],
      ["Ctrl", "Shift", "R"],
    ],
  },
  {
    action: "Primary action",
    variants: [
      ["⌘", "↵"],
      ["Ctrl", "Enter"],
    ],
  },
];

const navigationShortcuts: ShortcutRow[] = [
  { action: "Home", kind: "sequence", sequence: ["G", "H"] },
  { action: "All tools", kind: "sequence", sequence: ["G", "T"] },
];

function ShortcutGroup({ title, rows }: { title: string; rows: ShortcutRow[] }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
        {title}
      </p>
      <div className="border-border divide-border/70 bg-background/60 divide-y rounded-md border">
        {rows.map((row) => (
          <div
            key={row.action}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-3 py-2"
          >
            <span className="text-foreground text-sm">{row.action}</span>
            <KeyCombo row={row} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ShortcutsDialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const openDialog = () => setOpen(true);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      if (event.key === "?" && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        setOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener(OPEN_SHORTCUTS_DIALOG_EVENT, openDialog);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener(OPEN_SHORTCUTS_DIALOG_EVENT, openDialog);
    };
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="gap-5 p-6 sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>
            Press{" "}
            <Kbd size="sm" className="mx-0.5 align-middle">
              ?
            </Kbd>{" "}
            anywhere to open. Disabled while typing in an input field.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <ShortcutGroup title="Global" rows={globalShortcuts} />
          <ShortcutGroup title="In tools" rows={toolShortcuts} />
          <ShortcutGroup title="Navigation" rows={navigationShortcuts} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
