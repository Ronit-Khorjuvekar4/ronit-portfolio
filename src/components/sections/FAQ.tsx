"use client";

import { useState } from "react";

import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { faqs } from "@/data/faq";
import { cn } from "@/lib/utils";

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <Section
      id="faq"
      background="dark"
      spacing="none"
      className="scroll-mt-28"
    >
      <Container className="py-[var(--section-space)]">
        <div className="grid gap-8 lg:grid-cols-[minmax(16rem,0.6fr)_minmax(0,1.4fr)] lg:gap-[clamp(4rem,8vw,8rem)]">
          <div>
            <SectionLabel className="text-accent">06 / FAQ</SectionLabel>
            <h2 className="mt-5 max-w-[9ch] text-balance font-sans text-heading-2 font-semibold leading-heading-2 tracking-heading-2">
              Useful answers, before we{" "}
              <span className="font-accent text-accent">begin.</span>
            </h2>
            <p className="mt-7 max-w-[24rem] font-sans text-base leading-[1.7] text-dark-section-muted">
              The practical questions that usually come up in a first project
              conversation.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              const panelId = `faq-panel-${index}`;
              const triggerId = `faq-trigger-${index}`;

              return (
                <article
                  key={faq.question}
                  className={cn(
                    "overflow-hidden rounded-[0.875rem] border transition-colors",
                    isOpen
                      ? "border-accent bg-accent text-foreground"
                      : "border-dark-section-text/10 bg-primary-soft text-dark-section-text",
                  )}
                >
                  <h3 className="text-base">
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left font-sans text-[0.9375rem] font-semibold leading-[1.35] sm:px-7 sm:py-6 sm:text-base"
                    >
                      <span>{faq.question}</span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-full border text-lg leading-none transition-transform",
                          isOpen
                            ? "rotate-45 border-foreground/30"
                            : "border-dark-section-text/20",
                        )}
                      >
                        +
                      </span>
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={cn(
                      "grid transition-[grid-template-rows] duration-300",
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                    )}
                  >
                    <div className="overflow-hidden">
                      <p
                        className={cn(
                          "max-w-[45rem] px-5 pb-6 pr-16 font-sans text-sm leading-[1.75] sm:px-7 sm:pb-7 sm:pr-20",
                          isOpen ? "text-foreground/75" : "text-dark-section-muted",
                        )}
                      >
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </Container>
    </Section>
  );
}
