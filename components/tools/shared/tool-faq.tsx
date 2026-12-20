"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

export function ToolFaq({ faqs }: { faqs: { question: string; answer: string }[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (!faqs || faqs.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto max-w-4xl border-t border-[#e5e5e5] px-4 py-14 md:px-6 dark:border-[#334155]">
      <p className="mb-4 text-xs font-medium tracking-wide text-[#707375] uppercase dark:text-[#94a3b8]">
        Frequently asked questions
      </p>

      <div className="divide-y divide-[#e5e5e5]">
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div key={index} className="group">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left text-sm font-medium text-[#333333] transition-colors hover:text-[#f66213] dark:text-[#f1f5f9]"
                aria-expanded={isOpen}
              >
                {faq.question}
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#707375] transition-transform dark:text-[#94a3b8] ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen ? (
                <div className="pb-4 text-sm leading-relaxed text-[#707375] dark:text-[#94a3b8]">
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
