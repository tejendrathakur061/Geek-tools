import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center md:px-6">
      <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">404</p>
      <h1 className="mt-2 text-2xl font-semibold">Page not found</h1>
      <p className="text-muted-foreground mt-2 text-sm">
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </p>
      <div className="mt-6 flex justify-center gap-2">
        <Link
          href="/"
          className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-9 items-center justify-center rounded-md px-4 text-sm transition-colors"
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
