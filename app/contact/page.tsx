import Link from "next/link";
import { Clock, Mail, MapPin, MessageSquare } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";

export const metadata = {
  title: "Contact",
  description:
    "Get in touch with the GeekTools team. Ask about support, report a bug, or request a feature.",
};

const details = [
  {
    icon: Mail,
    title: "Email",
    value: "support@geektools.dev",
    href: "mailto:support@geektools.dev",
  },
  {
    icon: Clock,
    title: "Response time",
    value: "Within 2 business days",
  },
  {
    icon: MapPin,
    title: "Location",
    value: "Built and hosted in the browser",
  },
  {
    icon: MessageSquare,
    title: "Best for",
    value: "Bugs, feature ideas, privacy questions",
  },
];

export default function ContactPage() {
  return (
    <main className="flex-1">
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-12 md:px-6 md:pt-20 md:pb-16">
        <p className="mb-3 text-xs font-medium tracking-wide text-[#707375] uppercase dark:text-[#94a3b8]">
          Contact
        </p>
        <h1 className="max-w-3xl text-4xl leading-tight font-bold tracking-tight text-[#333333] md:text-6xl dark:text-[#f1f5f9]">
          We are here to help.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#707375] md:text-lg dark:text-[#94a3b8]">
          Have a question, found a bug, or want to suggest a tool? Send us a message. We read every
          one.
        </p>
      </section>

      <section className="mx-auto max-w-6xl border-t border-[#e5e5e5] px-4 py-12 md:px-6 md:py-16 dark:border-[#334155]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <p className="mb-2 text-xs font-medium tracking-wide text-[#707375] uppercase dark:text-[#94a3b8]">
              Contact details
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-[#333333] dark:text-[#f1f5f9]">
              Reach us directly
            </h2>
            <div className="mt-6 flex flex-col gap-3">
              {details.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#e5e5e5] bg-white p-4 transition-all duration-200 hover:border-[#f66213]/40 hover:shadow-md dark:border-[#334155] dark:bg-[#0f172a]"
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="h-4 w-4 shrink-0 text-[#f66213]" />
                    <div>
                      <p className="text-xs font-medium text-[#333333] dark:text-[#f1f5f9]">
                        {item.title}
                      </p>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="text-sm text-[#707375] transition-colors hover:text-[#f66213] dark:text-[#94a3b8]"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p className="text-sm text-[#707375] dark:text-[#94a3b8]">{item.value}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3">
            <p className="mb-2 text-xs font-medium tracking-wide text-[#707375] uppercase dark:text-[#94a3b8]">
              Support request
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-[#333333] dark:text-[#f1f5f9]">
              Send a message
            </h2>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl border-t border-[#e5e5e5] px-4 py-12 text-center md:px-6 md:py-16 dark:border-[#334155]">
        <h2 className="text-2xl font-bold tracking-tight text-[#333333] md:text-3xl dark:text-[#f1f5f9]">
          Prefer to browse first?
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#707375] dark:text-[#94a3b8]">
          Most questions are answered in the tool pages and their FAQs.
        </p>
        <Link
          href="/tools"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-[#f66213] px-5 text-sm font-medium text-white transition-colors hover:bg-[#e05a0f] active:scale-[0.98]"
        >
          Browse all tools
        </Link>
      </section>
    </main>
  );
}
