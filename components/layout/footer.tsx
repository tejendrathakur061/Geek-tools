import Link from "next/link";

import { FeedbackButton } from "@/components/layout/feedback-button";

const columns = [
  {
    title: "Product",
    links: [
      { label: "All tools", href: "/tools" },
      { label: "PDF tools", href: "/tools#pdf" },
      { label: "Image tools", href: "/tools#image" },
      { label: "Developer tools", href: "/tools#code" },
      { label: "Text tools", href: "/tools#text" },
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

export function Footer() {
  return (
    <footer className="border-line mt-auto border-t">
      <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link href="/" className="text-xl font-bold tracking-[-0.02em]">
              GeekTools<span className="text-primary">.</span>
            </Link>
            <p className="text-muted-foreground mt-3 max-w-xs text-xs leading-relaxed">
              Fast, private, browser-based utilities. Your files never leave your device.
            </p>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <p className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
                {column.title}
              </p>
              <ul className="mt-3 flex flex-col gap-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-line mt-10 flex flex-col items-start gap-2 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted-foreground font-mono text-[11px] tracking-tight">
            © {new Date().getFullYear()} GeekTools
          </p>
          <div className="text-muted-foreground flex items-center gap-1.5 font-mono text-[11px]">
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
