import Link from "next/link";
import { ShieldCheck, Zap, Lock, Globe, ArrowRight } from "lucide-react";
import { categories } from "@/lib/tools/categories";
import { getToolsByCategory, tools } from "@/lib/tools/catalog";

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
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-12 md:px-6 md:pt-20 md:pb-16">
        <p className="mb-3 text-xs font-medium tracking-wide text-[#707375] uppercase dark:text-[#94a3b8]">
          About GeekTools
        </p>
        <h1 className="max-w-3xl text-4xl leading-tight font-bold tracking-tight text-[#333333] md:text-6xl dark:text-[#f1f5f9]">
          Small tools that do one thing well.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#707375] md:text-lg dark:text-[#94a3b8]">
          GeekTools is a growing collection of fast, free, browser-based utilities for PDFs, images,
          code, text, and everyday tasks. Everything runs on your device. Your files never leave
          your browser.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link
            href="/tools"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#f66213] px-5 text-sm font-medium text-white transition-colors hover:bg-[#e05a0f] active:scale-[0.98]"
          >
            Browse all tools
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/contact"
            className="text-sm text-[#707375] transition-colors hover:text-[#f66213] dark:text-[#94a3b8]"
          >
            Get in touch →
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-6xl border-t border-[#e5e5e5] px-4 py-12 md:px-6 dark:border-[#334155]">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          <div>
            <p className="text-3xl font-bold tracking-tight text-[#333333] dark:text-[#f1f5f9]">
              {tools.length}
            </p>
            <p className="mt-1 text-xs tracking-wide text-[#707375] uppercase dark:text-[#94a3b8]">
              Tools
            </p>
          </div>
          <div>
            <p className="text-3xl font-bold tracking-tight text-[#333333] dark:text-[#f1f5f9]">
              {categories.length}
            </p>
            <p className="mt-1 text-xs tracking-wide text-[#707375] uppercase dark:text-[#94a3b8]">
              Categories
            </p>
          </div>
          <div>
            <p className="text-3xl font-bold tracking-tight text-[#333333] dark:text-[#f1f5f9]">
              {liveCount}
            </p>
            <p className="mt-1 text-xs tracking-wide text-[#707375] uppercase dark:text-[#94a3b8]">
              Live now
            </p>
          </div>
          <div>
            <p className="text-3xl font-bold tracking-tight text-[#333333] dark:text-[#f1f5f9]">
              0
            </p>
            <p className="mt-1 text-xs tracking-wide text-[#707375] uppercase dark:text-[#94a3b8]">
              Uploads
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-6xl border-t border-[#e5e5e5] px-4 py-12 md:px-6 md:py-16 dark:border-[#334155]">
        <p className="mb-2 text-xs font-medium tracking-wide text-[#707375] uppercase dark:text-[#94a3b8]">
          Why GeekTools
        </p>
        <h2 className="text-2xl font-bold tracking-tight text-[#333333] dark:text-[#f1f5f9]">
          Built on a few simple ideas
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <div
              key={value.title}
              className="rounded-xl border border-[#e5e5e5] bg-white p-6 transition-all duration-200 hover:border-[#f66213]/40 hover:shadow-md dark:border-[#334155] dark:bg-[#0f172a]"
            >
              <value.icon className="h-5 w-5 text-[#f66213]" />
              <h3 className="mt-4 text-base font-semibold text-[#333333] dark:text-[#f1f5f9]">
                {value.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#707375] dark:text-[#94a3b8]">
                {value.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl border-t border-[#e5e5e5] px-4 py-12 md:px-6 md:py-16 dark:border-[#334155]">
        <p className="mb-2 text-xs font-medium tracking-wide text-[#707375] uppercase dark:text-[#94a3b8]">
          How it works
        </p>
        <h2 className="text-2xl font-bold tracking-tight text-[#333333] dark:text-[#f1f5f9]">
          Three steps, no setup
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.n}
              className="rounded-xl border border-[#e5e5e5] bg-white p-6 transition-all duration-200 hover:border-[#f66213]/40 hover:shadow-md dark:border-[#334155] dark:bg-[#0f172a]"
            >
              <p className="text-xs font-medium tracking-wide text-[#f66213] uppercase">{step.n}</p>
              <h3 className="mt-3 text-base font-semibold text-[#333333] dark:text-[#f1f5f9]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#707375] dark:text-[#94a3b8]">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-6xl border-t border-[#e5e5e5] px-4 py-12 md:px-6 md:py-16 dark:border-[#334155]">
        <p className="mb-2 text-xs font-medium tracking-wide text-[#707375] uppercase dark:text-[#94a3b8]">
          What we build
        </p>
        <h2 className="text-2xl font-bold tracking-tight text-[#333333] dark:text-[#f1f5f9]">
          Tools by category
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/tools#${category.id}`}
              className="group rounded-xl border border-[#e5e5e5] bg-white p-6 transition-all duration-200 hover:border-[#f66213]/40 hover:shadow-md dark:border-[#334155] dark:bg-[#0f172a]"
            >
              <h3 className="text-base font-semibold text-[#333333] dark:text-[#f1f5f9]">
                {category.name}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[#707375] dark:text-[#94a3b8]">
                {category.description}
              </p>
              <p className="mt-4 text-xs text-[#707375] dark:text-[#94a3b8]">
                {getToolsByCategory(category.id).length} tools
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl border-t border-[#e5e5e5] px-4 py-16 text-center sm:py-20 md:px-6 dark:border-[#334155]">
        <h2 className="text-2xl font-bold tracking-tight text-[#333333] md:text-3xl dark:text-[#f1f5f9]">
          Ready to get to work?
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#707375] dark:text-[#94a3b8]">
          Open any tool and start. No account, no download, no wait.
        </p>
        <Link
          href="/tools"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-[#f66213] px-5 text-sm font-medium text-white transition-colors hover:bg-[#e05a0f] active:scale-[0.98]"
        >
          Browse all tools
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </main>
  );
}
