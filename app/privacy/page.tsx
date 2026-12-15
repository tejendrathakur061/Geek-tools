import Link from "next/link";

export const metadata = {
  title: "Privacy Policy",
  description: "How GeekTools handles your data. Short version: we do not collect it.",
};

const sections = [
  {
    title: "1. What we collect",
    body: [
      "GeekTools does not collect personal data. There are no accounts, no sign-in, and no user profiles.",
      "The tools run entirely in your browser. Files, text, and images you use are processed on your device and are never uploaded to our servers.",
    ],
  },
  {
    title: "2. How tools work",
    body: [
      "Every tool on this site runs client-side. When you drop a file or paste text, the work happens in your browser tab.",
      "We do not store your files, your inputs, or your results. Once you close the tab, the data is gone.",
    ],
  },
  {
    title: "3. Cookies and analytics",
    body: [
      "We do not use tracking cookies or third-party analytics. The site may use basic, non-identifying storage to remember small preferences such as your theme choice.",
      "No advertising networks are used.",
    ],
  },
  {
    title: "4. Third-party services",
    body: [
      "GeekTools does not send your data to third parties. Embedded libraries (such as PDF.js and pdf-lib) run locally in your browser.",
      "If a tool ever needs a network request, it will say so clearly on that tool's page.",
    ],
  },
  {
    title: "5. Children's privacy",
    body: [
      "The site is not directed at children under 13. We do not knowingly collect data from anyone, including children.",
    ],
  },
  {
    title: "6. Changes to this policy",
    body: [
      "We may update this policy as the site grows. The latest version is always on this page, with the date below.",
    ],
  },
  {
    title: "7. Contact",
    body: ["Questions about privacy? Email us at support@geektools.dev or use the contact page."],
  },
];

export default function PrivacyPage() {
  return (
    <main className="flex-1">
      <section className="mx-auto max-w-3xl px-4 pt-20 pb-12 md:px-6 md:pt-28">
        <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">Legal</p>
        <h1 className="mt-4 text-4xl leading-[1.05] font-semibold tracking-[-0.03em] md:text-5xl">
          Privacy Policy
        </h1>
        <p className="text-muted-foreground mt-4 text-sm">Last updated: December 14, 2026</p>
        <p className="text-muted-foreground mt-6 text-base leading-relaxed">
          GeekTools is built on one rule: your work stays yours. This page explains what that means
          in practice.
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
            <Link href="/terms" className="text-foreground underline-offset-4 hover:underline">
              Terms of Service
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
