export function OutputEmpty({
  message = "Output will appear here.",
  hint,
}: {
  message?: string;
  hint?: string;
}) {
  return (
    <div className="border-line bg-card flex min-h-[120px] flex-col items-center justify-center gap-1 rounded-md border p-6 text-center">
      <p className="text-muted-foreground text-xs">{message}</p>
      {hint ? <p className="text-muted-foreground/60 text-[11px]">{hint}</p> : null}
    </div>
  );
}
