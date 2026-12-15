"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

export function ToolFaq({ faqs }: { faqs: { question: string; answer: string }[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (!faqs || faqs.length === 0) {
    return null;
  }

  return (
    <section className="border-line mx-auto max-w-4xl border-t px-4 py-14 md:px-6">
      <p className="text-muted-foreground font-mono text-[11px] tracking-[0.14em] uppercase">FAQ</p>

      <div className="divide-line mt-4 divide-y">
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div key={index} className="group">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="text-foreground flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left text-sm font-medium"
                aria-expanded={isOpen}
              >
                {faq.question}
                <ChevronDown
                  className={`text-muted-foreground h-4 w-4 shrink-0 transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen ? (
                <div className="text-muted-foreground pb-4 text-sm leading-relaxed">
                  {faq.answer}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
