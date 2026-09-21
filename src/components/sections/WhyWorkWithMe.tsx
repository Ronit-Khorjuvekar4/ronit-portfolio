import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { cn } from "@/lib/utils";

const reasons = [
  {
    number: "01",
    title: "Built Around You",
    description:
      "Your requirements and customer journey shape the website—not a recycled template.",
  },
  {
    number: "02",
    title: "Responsive By Default",
    description:
      "Every layout is considered across phones, tablets, laptops, and larger screens.",
  },
  {
    number: "03",
    title: "Direct Communication",
    description:
      "You speak to the person doing the work, so context stays clear and decisions move faster.",
  },
  {
    number: "04",
    title: "Creative With Purpose",
    description:
      "Design choices support clarity, trust, and action instead of adding decoration for its own sake.",
  },
] as const;

export function WhyWorkWithMe() {
  return (
    <Section
      id="why-work-with-me"
      background="accent"
      className="scroll-mt-28"
    >
      <Container className="grid gap-12 lg:grid-cols-[minmax(18rem,0.7fr)_minmax(0,1.3fr)] lg:gap-[clamp(4rem,8vw,8rem)]">
        <ScrollReveal className="lg:sticky lg:top-32 lg:self-start">
          <SectionLabel className="text-primary">05 / Why Work With Me</SectionLabel>
          <h2 className="mt-5 max-w-[10ch] text-balance font-sans text-heading-2 font-semibold leading-heading-2 tracking-heading-2">
            Less friction. More useful{" "}
            <span className="font-accent text-primary">work.</span>
          </h2>
          <p className="mt-7 max-w-[28rem] font-sans text-base leading-[1.7] text-muted">
            A direct, thoughtful way to build the website your business
            genuinely needs.
          </p>
        </ScrollReveal>

        <div className="grid gap-4 sm:grid-cols-2">
          {reasons.map((reason, index) => (
            <ScrollReveal
              key={reason.number}
              delay={index * 100}
              className={cn(index % 2 === 1 && "sm:translate-y-8")}
            >
              <article
                className={cn(
                  "flex min-h-[18rem] flex-col rounded-[1.125rem] border p-7 sm:p-8 h-full",
                  index === 0
                    ? "border-primary bg-primary text-dark-section-text"
                    : "border-primary/15 bg-surface text-foreground",
                )}
              >
                <p
                  className={cn(
                    "font-sans text-xs font-bold uppercase tracking-[0.14em]",
                    index === 0 ? "text-accent" : "text-primary",
                  )}
                >
                  {reason.number}
                </p>
                <h3 className="mt-auto pt-12 font-sans text-[clamp(1.5rem,2.5vw,2rem)] font-semibold leading-[1.08] tracking-[-0.03em]">
                  {reason.title}
                </h3>
                <p
                  className={cn(
                    "mt-4 font-sans text-sm leading-[1.7]",
                    index === 0 ? "text-dark-section-muted" : "text-muted",
                  )}
                >
                  {reason.description}
                </p>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
