export function ToolLoading({ label = "LOADING…" }: { label?: string }) {
  return (
    <div className="flex flex-col gap-3 py-10" aria-busy="true" aria-live="polite">
      <div className="bg-secondary/50 h-4 w-1/3 animate-pulse rounded-md" />
      <div className="bg-secondary/50 h-24 animate-pulse rounded-md" />
      <div className="bg-secondary/50 h-4 w-2/3 animate-pulse rounded-md" />
      <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">{label}</p>
    </div>
  );
}
