import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { industries } from "@/data/industries";
import { cn } from "@/lib/utils";

export function Industries() {
  return (
    <Section id="industries" spacing="none" className="scroll-mt-28 pb-[var(--section-space)]">
      <Container>
        <SectionHeader
          number="03"
          label="Industries"
          meta="Seven kinds of business"
        />
        <div className="mb-[clamp(3rem,4.17vw,3.75rem)] mt-[2.875rem] grid gap-8 lg:grid-cols-[minmax(0,1fr)_22.5rem] lg:items-end lg:gap-[clamp(4rem,8.33vw,7.5rem)]">
          <h2 className="text-balance font-display text-heading-2 font-semibold leading-heading-2 tracking-heading-2">
            Built for businesses.
            <br />
            Not built from a template.
          </h2>
          <p className="font-sans text-[0.9375rem] leading-[1.7] text-brand-secondary">
            The businesses I build for most often. Each one needs a different
            first screen.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map((industry, index) => (
            <article
              key={industry.id}
              className={cn(
                "group flex min-h-[11.25rem] flex-col justify-between border border-brand-line p-7 transition-colors duration-200 hover:border-brand-accent hover:bg-brand-accent/10 sm:p-8",
                index % 3 === 1 && "bg-brand-surface",
                index % 3 === 2 && "bg-brand-accent/10",
                index === industries.length - 1 && "lg:col-start-2",
              )}
            >
              <div>
                <p className="font-display text-xs font-medium leading-none text-brand-subtle">
                  {industry.number}
                </p>
                <h3 className="mt-4 font-display text-[clamp(1.375rem,1.8vw,1.625rem)] font-semibold leading-[1.15] tracking-[-0.02em]">
                  {industry.title}
                </h3>
                <p className="mt-2.5 font-sans text-sm leading-[1.6] text-brand-muted">
                  {industry.description}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="mt-4 self-end text-sm text-brand-subtle transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              >
                ↗
              </span>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
