import Link from "next/link";
import { Infinity as InfinityIcon, ShieldCheck, Sparkles, Zap } from "lucide-react";

import { FeedbackButton } from "@/components/layout/feedback-button";

const columns = [
  {
    title: "Tools",
    links: [
      { label: "All tools", href: "/tools" },
      { label: "PDF tools", href: "/tools/pdf" },
      { label: "Image tools", href: "/tools/image" },
      { label: "Developer tools", href: "/tools/developer" },
      { label: "Text tools", href: "/tools/text" },
      { label: "Productivity tools", href: "/tools/productivity" },
      { label: "Utility tools", href: "/tools/utility" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

const highlights = [
  { icon: ShieldCheck, label: "No uploads" },
  { icon: Zap, label: "No signup" },
  { icon: InfinityIcon, label: "100% free" },
];

export function Footer() {
  return (
    <footer className="border-line mt-auto border-t bg-[#f8faff] dark:border-slate-800 dark:bg-[#0d1220]">
      <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1fr] lg:gap-12">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2.5" aria-label="GeekTools home">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#4f46e5] to-[#7c3aed] shadow-sm">
                <Sparkles className="h-5 w-5 text-white" />
              </span>
              <span className="text-xl font-bold tracking-tight text-[#0f172a] dark:text-[#f8fafc]">
                Geek<span className="text-[#4f46e5] dark:text-[#818cf8]">Tools</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-[#64748b] dark:text-[#94a3b8]">
              Fast, private, browser-based utilities. Your files never leave your device.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {highlights.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e2e8f5] bg-white px-2.5 py-1 text-xs font-medium text-[#475569] dark:border-slate-700 dark:bg-[#131a2a] dark:text-slate-300"
                >
                  <Icon className="h-3.5 w-3.5 text-[#4f46e5] dark:text-[#818cf8]" />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <p className="text-xs font-semibold tracking-wider text-[#0f172a] uppercase dark:text-slate-200">
                {column.title}
              </p>
              <ul className="mt-4 flex flex-col gap-2.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-[#64748b] transition-colors hover:text-[#4f46e5] dark:text-[#94a3b8] dark:hover:text-[#818cf8]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start gap-3 border-t border-[#e6ebf5] pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
            © {new Date().getFullYear()} GeekTools. All rights reserved.
          </p>
          <div className="text-muted-foreground flex items-center gap-2 font-mono text-[11px]">
            <Link href="/privacy" className="hover:text-foreground transition-colors">
              Privacy
            </Link>
            <span>·</span>
            <Link href="/terms" className="hover:text-foreground transition-colors">
              Terms
            </Link>
            <span>·</span>
            <FeedbackButton />
          </div>
        </div>
      </div>
    </footer>
  );
}
