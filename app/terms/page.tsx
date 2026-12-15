import Link from "next/link";

export const metadata = {
  title: "Terms of Service",
  description: "The terms that apply when you use GeekTools.",
};

const sections = [
  {
    title: "1. Acceptance of terms",
    body: [
      "By using GeekTools, you agree to these terms. If you do not agree, do not use the site.",
      "We may update these terms. Continued use after a change means you accept the new version.",
    ],
  },
  {
    title: "2. What GeekTools is",
    body: [
      "GeekTools is a collection of free, browser-based utilities. We provide them as-is, with no warranty of any kind.",
      "The tools are meant to help with everyday tasks. They are not professional advice, and they are not a substitute for dedicated software when accuracy is critical.",
    ],
  },
  {
    title: "3. Your use of the tools",
    body: [
      "You may use the tools for personal or commercial work, free of charge.",
      "You are responsible for the files and data you process. Do not use the tools to break the law or to handle content you do not have the right to use.",
    ],
  },
  {
    title: "4. No data collection",
    body: [
      "GeekTools does not collect, store, or transmit your files or inputs. Processing happens in your browser.",
      "Because we never receive your data, we cannot recover it if you lose it. Keep your own backups.",
    ],
  },
  {
    title: "5. Availability",
    body: [
      "We try to keep the site available, but we do not guarantee uptime. Features may change or be removed without notice.",
    ],
  },
  {
    title: "6. Limitation of liability",
    body: [
      "GeekTools is provided without warranty. We are not liable for any loss, damage, or claim arising from your use of the site or its tools, to the fullest extent allowed by law.",
    ],
  },
  {
    title: "7. Intellectual property",
    body: [
      "The site design and code belong to GeekTools. You may not copy or redistribute them without permission.",
      "You keep all rights to the files and content you process with the tools.",
    ],
  },
  {
    title: "8. Contact",
    body: ["Questions about these terms? Email support@geektools.dev or use the contact page."],
  },
];

export default function TermsPage() {
  return (
    <main className="flex-1">
      <section className="mx-auto max-w-3xl px-4 pt-20 pb-12 md:px-6 md:pt-28">
        <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">Legal</p>
        <h1 className="mt-4 text-4xl leading-[1.05] font-semibold tracking-[-0.03em] md:text-5xl">
          Terms of Service
        </h1>
        <p className="text-muted-foreground mt-4 text-sm">Last updated: December 14, 2026</p>
        <p className="text-muted-foreground mt-6 text-base leading-relaxed">
          These terms govern your use of GeekTools. They are written to be read, not to confuse.
        </p>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-20 md:px-6">
        <div className="flex flex-col gap-10">
          {sections.map((section) => (
            <div key={section.title}>
              <h2 className="text-lg font-semibold tracking-tight">{section.title}</h2>
              <div className="mt-3 flex flex-col gap-3">
                {section.body.map((paragraph, index) => (
                  <p key={index} className="text-muted-foreground text-sm leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="border-line mt-12 border-t pt-8">
          <p className="text-muted-foreground text-sm">
            See also:{" "}
            <Link href="/privacy" className="text-foreground underline-offset-4 hover:underline">
              Privacy Policy
            </Link>{" "}
            ·{" "}
            <Link href="/contact" className="text-foreground underline-offset-4 hover:underline">
              Contact
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
