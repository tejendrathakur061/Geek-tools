export function ToolLoading({ label = "LOADING…" }: { label?: string }) {
  return (
    <div className="flex flex-col gap-3 py-10" aria-busy="true" aria-live="polite">
      <div className="h-4 w-1/3 animate-pulse rounded-xl bg-[#f5f5f5] dark:bg-[#334155]" />
      <div className="h-24 animate-pulse rounded-xl bg-[#f5f5f5] dark:bg-[#334155]" />
      <div className="h-4 w-2/3 animate-pulse rounded-xl bg-[#f5f5f5] dark:bg-[#334155]" />
      <p className="text-xs font-medium tracking-wide text-[#707375] uppercase dark:text-[#94a3b8]">
        {label}
      </p>
    </div>
  );
}
