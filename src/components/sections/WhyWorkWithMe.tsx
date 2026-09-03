import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { cn } from "@/lib/utils";

const reasons = [
  {
    number: "01",
    title: "Built Around You",
    description:
      "Requirements first, layout second. The structure follows what you actually sell.",
  },
  {
    number: "02",
    title: "Responsive By Default",
    description:
      "Most of your visitors are on a phone. That is where the design starts.",
  },
  {
    number: "03",
    title: "Direct Communication",
    description: "No account manager relaying messages. Ask, decide, ship.",
  },
  {
    number: "04",
    title: "Creative With Purpose",
    description:
      "Every effect on the page has a reason. Nothing is there to look busy.",
  },
] as const;

export function WhyWorkWithMe() {
  return (
    <Section
      id="why-work-with-me"
      background="dark"
      spacing="none"
      className="scroll-mt-28"
    >
      <Container className="py-[var(--section-space)]">
        <SectionHeader
          dark
          number="05"
          label="Why work with me"
          meta="One developer, start to finish"
        />
        <div className="mb-[clamp(4rem,6.25vw,5.625rem)] mt-[2.875rem] grid gap-8 lg:grid-cols-[minmax(0,1fr)_21.25rem] lg:gap-[clamp(4rem,8.33vw,7.5rem)]">
          <h2 className="text-balance font-display text-heading-2 font-semibold leading-heading-2 tracking-heading-2 text-brand-on-dark">
            No unnecessary middlemen.
            <br />
            No unnecessary features.
          </h2>
          <p className="pt-1.5 font-sans text-[0.9375rem] leading-[1.7] text-brand-on-dark/60">
            You talk to the person building the website. That is the whole
            arrangement.
          </p>
        </div>

        <div className="grid border-t border-brand-line-dark md:grid-cols-2 lg:grid-cols-4">
          {reasons.map((reason, index) => (
            <article
              key={reason.number}
              className={cn(
                "border-b border-brand-line-dark py-8 md:px-8 lg:border-b-0 lg:pb-0 lg:pt-[2.375rem]",
                index % 2 === 0 ? "md:pl-0 md:pr-8" : "md:pr-0",
                index < 2 && "md:border-b",
                index < reasons.length - 1 && "lg:border-r",
                index === 0 && "lg:pl-0 lg:pr-[2.125rem]",
                index > 0 && index < reasons.length - 1 && "lg:px-[2.125rem]",
                index === reasons.length - 1 &&
                  "border-b-0 lg:pl-[2.125rem] lg:pr-0",
              )}
            >
              <p className="font-display text-xs font-medium leading-none text-brand-accent">
                {reason.number}
              </p>
              <h3 className="mt-5 font-display text-2xl font-semibold leading-[1.2] tracking-[-0.02em] text-brand-on-dark">
                {reason.title}
              </h3>
              <p className="mt-3 font-sans text-sm leading-[1.65] text-brand-on-dark/60">
                {reason.description}
              </p>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
