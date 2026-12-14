import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <main className="bg-background text-foreground flex min-h-screen flex-col items-center justify-center gap-8 p-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">GeekTools</h1>
        <p className="text-muted-foreground text-lg">The tools you need. Nothing you don&apos;t.</p>
        <p className="text-muted-foreground text-xs">
          Phase 1 · Stage 2 — Design system foundation
        </p>
      </div>

      <ThemeToggle />

      <div className="border-border bg-card grid w-full max-w-2xl grid-cols-2 gap-3 rounded-lg border p-4 sm:grid-cols-3">
        <div className="bg-background border-border flex h-20 flex-col justify-end rounded-md border p-2 text-xs">
          <span className="text-muted-foreground">background</span>
        </div>
        <div className="bg-card border-border flex h-20 flex-col justify-end rounded-md border p-2 text-xs">
          <span className="text-muted-foreground">card</span>
        </div>
        <div className="bg-secondary border-border flex h-20 flex-col justify-end rounded-md border p-2 text-xs">
          <span className="text-muted-foreground">secondary</span>
        </div>
        <div className="bg-primary flex h-20 flex-col justify-end rounded-md p-2 text-xs">
          <span className="text-primary-foreground">primary</span>
        </div>
        <div className="bg-soft-purple flex h-20 flex-col justify-end rounded-md p-2 text-xs">
          <span className="text-foreground">soft-purple</span>
        </div>
        <div className="bg-soft-blue flex h-20 flex-col justify-end rounded-md p-2 text-xs">
          <span className="text-foreground">soft-blue</span>
        </div>
        <div className="bg-soft-green flex h-20 flex-col justify-end rounded-md p-2 text-xs">
          <span className="text-foreground">soft-green</span>
        </div>
        <div className="bg-muted border-border flex h-20 flex-col justify-end rounded-md border p-2 text-xs">
          <span className="text-muted-foreground">muted</span>
        </div>
        <div className="border-border flex h-20 flex-col justify-end rounded-md border-2 p-2 text-xs">
          <span className="text-muted-foreground">border</span>
        </div>
      </div>

      <p className="text-muted-foreground max-w-md text-center text-sm">
        Toggle the theme. Colors should switch instantly. Reload the page — theme should persist.
        Set OS to dark mode with no saved preference — page should follow system.
      </p>
    </main>
  );
}
