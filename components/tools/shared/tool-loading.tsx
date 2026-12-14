export function ToolLoading({ label = "LOADING…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-20">
      <div className="border-muted border-t-foreground h-5 w-5 animate-spin rounded-full border-2" />
      <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">{label}</p>
    </div>
  );
}
