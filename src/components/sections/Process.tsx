import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { processSteps } from "@/data/process";
import { cn } from "@/lib/utils";

export function Process() {
  return (
    <Section id="process" className="scroll-mt-28">
      <Container>
        <SectionHeader
          number="06"
          label="Process"
          meta="Usually two to four weeks"
        />
        <div className="mb-[clamp(3.75rem,5.56vw,5rem)] mt-[2.875rem] grid gap-8 lg:grid-cols-[minmax(0,1fr)_18.75rem] lg:items-end">
          <h2 className="text-balance font-display text-heading-2 font-semibold leading-heading-2 tracking-heading-2">
            From idea to live website.
          </h2>
          <p className="font-sans text-sm leading-[1.65] text-brand-muted">
            Five steps. You always know which one we are in.
          </p>
        </div>

        <div className="relative grid gap-0 before:absolute before:bottom-0 before:left-[0.4375rem] before:top-[0.4375rem] before:w-px before:bg-brand-foreground/18 md:grid-cols-5 md:gap-6 md:before:inset-x-0 md:before:bottom-auto md:before:left-0 md:before:top-[2.125rem] md:before:h-px md:before:w-auto">
          {processSteps.map((step, index) => (
            <article
              key={step.number}
              className="relative grid grid-cols-[0.875rem_minmax(0,1fr)] gap-x-6 pb-10 last:pb-0 md:block md:pb-0"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "relative z-10 size-3.5 rounded-full border border-brand-foreground/40 bg-brand-background md:mt-[1.6875rem]",
                  index === 0 && "border-brand-foreground bg-brand-accent",
                )}
              />
              <div className="md:mt-[1.875rem]">
                <p
                  className={cn(
                    "font-display text-[clamp(3rem,4.58vw,4.125rem)] font-semibold leading-none tracking-[-0.03em]",
                    index === 0 ? "text-brand-foreground" : "text-[#c3c0b8]",
                  )}
                >
                  {step.number}
                </p>
                <h3 className="mt-4 font-display text-xl font-semibold leading-[1.2] tracking-[-0.02em]">
                  {step.title}
                </h3>
                <p className="mt-2.5 max-w-[14rem] pr-2 font-sans text-[0.84375rem] leading-[1.6] text-brand-muted">
                  {step.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
