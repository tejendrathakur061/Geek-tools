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
      <section className="mx-auto max-w-6xl px-4 pt-20 pb-16 md:px-6 md:pt-28 md:pb-24">
        <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
          Contact
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl leading-[1.05] font-semibold tracking-[-0.03em] md:text-6xl">
          We are here to help.
        </h1>
        <p className="text-muted-foreground mt-6 max-w-2xl text-base leading-relaxed md:text-lg">
          Have a question, found a bug, or want to suggest a tool? Send us a message. We read every
          one.
        </p>
      </section>

      <section className="border-line mx-auto max-w-6xl border-t px-4 py-12 md:px-6 md:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
              Contact details
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">Reach us directly</h2>
            <div className="mt-6 flex flex-col gap-3">
              {details.map((item) => (
                <div key={item.title} className="border-line bg-card rounded-md border p-4">
                  <div className="flex items-center gap-3">
                    <item.icon className="text-primary h-4 w-4 shrink-0" />
                    <div>
                      <p className="text-xs font-medium">{item.title}</p>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p className="text-muted-foreground text-sm">{item.value}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3">
            <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
              Support request
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">Send a message</h2>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      <section className="border-line mx-auto max-w-6xl border-t px-4 py-12 text-center md:px-6 md:py-16">
        <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Prefer to browse first?
        </h2>
        <p className="text-muted-foreground mx-auto mt-3 max-w-md text-sm leading-relaxed">
          Most questions are answered in the tool pages and their FAQs.
        </p>
        <Link
          href="/tools"
          className="bg-primary text-primary-foreground mt-6 inline-flex h-10 items-center gap-2 rounded-md px-5 text-sm font-medium transition-opacity hover:opacity-90"
        >
          Browse all tools
        </Link>
      </section>
    </main>
  );
}
