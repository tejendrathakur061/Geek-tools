import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center sm:py-24 md:px-6">
      <p className="text-xs font-medium tracking-wide text-[#707375] uppercase dark:text-[#94a3b8]">
        404
      </p>
      <h1 className="mt-2 text-2xl font-bold text-[#333333] dark:text-[#f1f5f9]">Page not found</h1>
      <p className="mt-2 text-sm text-[#707375] dark:text-[#94a3b8]">
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </p>
      <div className="mt-6 flex justify-center gap-2">
        <Link
          href="/"
          className="inline-flex h-9 items-center justify-center rounded-lg bg-[#f66213] px-4 text-sm font-medium text-white transition-colors hover:bg-[#e05a0f] active:scale-[0.98]"
        >
          Go home
        </Link>
        <Link
          href="/tools"
          className="border-line bg-card text-foreground hover:bg-secondary inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm transition-colors"
        >
          Browse all tools
        </Link>
      </div>
    </div>
  );
}
