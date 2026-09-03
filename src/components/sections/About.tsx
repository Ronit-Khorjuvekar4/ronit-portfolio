import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { cn } from "@/lib/utils";
import Image from "next/image";

const roles = [
  "Website Developer",
  "Creative Problem Solver",
  "Professional Overthinker of Pixel Spacing",
] as const;

export function About() {
  return (
    <Section id="about" spacing="none" className="scroll-mt-28 pb-[var(--section-space)]">
      <Container>
        <SectionHeader
          number="07"
          label="Behind the websites"
          meta="Goa, India"
        />
        <div className="mt-[clamp(3rem,4.17vw,3.75rem)] grid gap-12 lg:grid-cols-[minmax(20rem,32.5rem)_minmax(0,1fr)] lg:items-start lg:gap-[clamp(4rem,6.95vw,6.25rem)]">
          <div className="relative aspect-[4/5] w-full max-w-[32.5rem] overflow-hidden border border-brand-foreground/15 bg-brand-surface shadow-[0_18px_50px_rgba(21,21,21,0.08)]">
            <Image
              src="/images/ronit/portrait-placeholder.svg"
              alt="Editorial portrait placeholder for Ronit"
              fill
              sizes="(min-width: 1024px) 520px, 100vw"
              className="object-cover"
            />
          </div>

          <div className="lg:pt-6">
            <h2 className="text-balance font-display text-[clamp(2.75rem,4.17vw,3.75rem)] font-semibold leading-[1.02] tracking-[-0.02em]">
              Hi, I&apos;m Ronit.
            </h2>
            <p className="mt-8 max-w-[32.5rem] font-sans text-[1.0625rem] leading-[1.7] text-brand-secondary">
              I&apos;m a freelance website developer. I work directly with the
              people who run the business, which means fewer handoffs, faster
              decisions, and a website that matches how the business actually
              works.
            </p>
            <p className="mt-5 max-w-[32.5rem] font-sans text-[1.0625rem] leading-[1.7] text-brand-secondary">
              Alongside development I handle marketing, design and video, so
              the website and everything around it stay consistent.
            </p>

            <ul className="mt-14 border-t border-brand-line">
              {roles.map((role, index) => (
                <li
                  key={role}
                  className={cn(
                    "border-b border-brand-line py-[1.125rem] font-display text-[1.0625rem] font-medium leading-none",
                    index === roles.length - 1 && "text-brand-muted",
                  )}
                >
                  {role}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </Section>
  );
}
