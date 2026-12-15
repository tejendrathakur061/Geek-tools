import Link from "next/link";
import { ShieldCheck, Zap, Lock, Globe, ArrowRight } from "lucide-react";
import { categories } from "@/lib/tools/categories";
import { getToolsByCategory, tools } from "@/lib/tools/registry";

export const metadata = {
  title: "About",
  description:
    "GeekTools is a privacy-first collection of fast, free, browser-based utilities. Learn what we build and why your files never leave your device.",
};

const values = [
  {
    icon: ShieldCheck,
    title: "Private by default",
    body: "Your files and text stay on your device. Nothing is uploaded, stored, or shared.",
  },
  {
    icon: Zap,
    title: "Fast and free",
    body: "No accounts, no paywalls, no limits. Open a tool and start working.",
  },
  {
    icon: Lock,
    title: "No tracking",
    body: "We do not collect personal data. The tools work without sign-in.",
  },
  {
    icon: Globe,
    title: "Works anywhere",
    body: "Everything runs in the browser. Use it on any device with a modern browser.",
  },
];

const steps = [
  {
    n: "01",
    title: "Pick a tool",
    body: "Browse by category or search. Every tool opens instantly.",
  },
  {
    n: "02",
    title: "Add your file or text",
    body: "Drop a file or paste text. It stays in your browser tab.",
  },
  {
    n: "03",
    title: "Get the result",
    body: "Download the output. Nothing leaves your device.",
  },
];

export default function AboutPage() {
  const liveCount = tools.filter((tool) => tool.status === "live").length;

  return (
    <main className="flex-1">
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-20 pb-16 md:px-6 md:pt-28 md:pb-24">
        <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
          About GeekTools
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl leading-[1.05] font-semibold tracking-[-0.03em] md:text-6xl">
          Small tools that do one thing well.
        </h1>
        <p className="text-muted-foreground mt-6 max-w-2xl text-base leading-relaxed md:text-lg">
          GeekTools is a growing collection of fast, free, browser-based utilities for PDFs, images,
          code, text, and everyday tasks. Everything runs on your device. Your files never leave
          your browser.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link
            href="/tools"
            className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-md px-5 text-sm font-medium transition-opacity hover:opacity-90"
          >
            Browse all tools
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/contact"
            className="text-muted-foreground hover:text-foreground text-sm transition-colors"
          >
            Get in touch →
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="border-line mx-auto max-w-6xl border-t px-4 py-12 md:px-6">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          <div>
            <p className="text-3xl font-semibold tracking-tight">{tools.length}</p>
            <p className="text-muted-foreground mt-1 text-xs tracking-[0.12em] uppercase">Tools</p>
          </div>
          <div>
            <p className="text-3xl font-semibold tracking-tight">{categories.length}</p>
            <p className="text-muted-foreground mt-1 text-xs tracking-[0.12em] uppercase">
              Categories
            </p>
          </div>
          <div>
            <p className="text-3xl font-semibold tracking-tight">{liveCount}</p>
            <p className="text-muted-foreground mt-1 text-xs tracking-[0.12em] uppercase">
              Live now
            </p>
          </div>
          <div>
            <p className="text-3xl font-semibold tracking-tight">0</p>
            <p className="text-muted-foreground mt-1 text-xs tracking-[0.12em] uppercase">
              Uploads
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="border-line mx-auto max-w-6xl border-t px-4 py-12 md:px-6 md:py-16">
        <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
          Why GeekTools
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">Built on a few simple ideas</h2>
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <div key={value.title} className="border-line bg-card rounded-md border p-6">
              <value.icon className="text-primary h-5 w-5" />
              <h3 className="mt-4 text-base font-medium tracking-[-0.01em]">{value.title}</h3>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{value.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-line mx-auto max-w-6xl border-t px-4 py-12 md:px-6 md:py-16">
        <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
          How it works
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">Three steps, no setup</h2>
        <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.n} className="border-line bg-card rounded-md border p-6">
              <p className="text-muted-foreground font-mono text-xs tracking-[0.14em]">{step.n}</p>
              <h3 className="mt-3 text-base font-medium tracking-[-0.01em]">{step.title}</h3>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="border-line mx-auto max-w-6xl border-t px-4 py-12 md:px-6 md:py-16">
        <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
          What we build
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">Tools by category</h2>
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/tools#${category.id}`}
              className="border-line bg-card hover:bg-secondary/40 group rounded-md border p-6 transition-colors"
            >
              <h3 className="text-base font-medium tracking-[-0.01em]">{category.name}</h3>
              <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                {category.description}
              </p>
              <p className="text-muted-foreground mt-4 font-mono text-[10px] tracking-[0.12em] uppercase">
                {getToolsByCategory(category.id).length} tools
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-line mx-auto max-w-6xl border-t px-4 py-20 text-center md:px-6">
        <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Ready to get to work?</h2>
        <p className="text-muted-foreground mx-auto mt-3 max-w-md text-sm leading-relaxed">
          Open any tool and start. No account, no download, no wait.
        </p>
        <Link
          href="/tools"
          className="bg-primary text-primary-foreground mt-6 inline-flex h-10 items-center gap-2 rounded-md px-5 text-sm font-medium transition-opacity hover:opacity-90"
        >
          Browse all tools
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </main>
  );
}
