import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { processSteps } from "@/data/process";
import { cn } from "@/lib/utils";

export function Process() {
  return (
    <Section id="process" className="scroll-mt-28 overflow-hidden">
      <Container>
        <ScrollReveal className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end">
          <div>
            <SectionLabel className="text-primary">04 / My Process</SectionLabel>
            <h2 className="mt-5 max-w-[11ch] text-balance font-sans text-heading-2 font-semibold leading-heading-2 tracking-heading-2">
              A clear route from idea to{" "}
              <span className="font-accent text-primary">live website.</span>
            </h2>
          </div>
          <p className="font-sans text-base leading-[1.7] text-muted lg:justify-self-end">
            Five focused stages, with the next decision always visible.
          </p>
        </ScrollReveal>

        <div className="relative mt-[clamp(3.5rem,6vw,5.5rem)] grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {processSteps.map((step, index) => (
            <ScrollReveal
              key={step.number}
              delay={index * 80}
              className={cn(index % 2 === 1 && "xl:translate-y-8")}
            >
              <article
                className={cn(
                  "relative min-h-[17rem] rounded-[1.125rem] border p-6 sm:p-7 h-full",
                  index === 2
                    ? "border-primary bg-primary text-dark-section-text"
                    : index === 4
                      ? "border-accent bg-accent text-foreground"
                      : "border-line bg-surface text-foreground",
                )}
              >
                <p
                  className={cn(
                    "font-sans text-[clamp(2.75rem,4vw,4rem)] font-bold leading-none tracking-[-0.06em]",
                    index === 2 ? "text-accent" : "text-primary/25",
                  )}
                >
                  {step.number}
                </p>
                <h3 className="mt-10 font-sans text-xl font-semibold tracking-[-0.025em]">
                  {step.title}
                </h3>
                <p
                  className={cn(
                    "mt-3 font-sans text-sm leading-[1.65]",
                    index === 2 ? "text-dark-section-muted" : "text-muted",
                  )}
                >
                  {step.description}
                </p>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
