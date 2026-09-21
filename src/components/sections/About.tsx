import Image from "next/image";

import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";

const disciplines = [
  "Website development",
  "Digital marketing",
  "Graphic design",
  "Video production",
] as const;

export function About() {
  return (
    <Section
      id="about"
      background="dark"
      spacing="none"
      className="scroll-mt-28 overflow-hidden"
    >
      <Container className="grid gap-14 py-[var(--section-space)] lg:grid-cols-[minmax(20rem,0.86fr)_minmax(0,1fr)] lg:items-center lg:gap-[clamp(4rem,8vw,8rem)]">
        <div className="relative mx-auto w-full max-w-[31rem]">
          <div className="animate-ambient-pulse absolute -left-8 -top-8 size-40 rounded-full bg-accent sm:size-52" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.125rem] border border-dark-section-text/15 bg-primary-soft">
            <Image
              src="/images/ronit/portrait-placeholder.svg"
              alt="Abstract editorial placeholder for Ronit's portrait"
              fill
              sizes="(min-width: 1024px) 42vw, 90vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-5 right-4 rounded-full border border-primary bg-accent px-5 py-3 font-sans text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-foreground sm:right-8">
            Mumbai, Maharashatra, India
          </div>
        </div>

        <div>
          <SectionLabel className="text-accent">02 / Introduction</SectionLabel>
          <h2 className="mt-6 max-w-[12ch] text-balance font-sans text-heading-2 font-semibold leading-heading-2 tracking-heading-2">
            One person from the first idea to the{" "}
            <span className="font-accent text-accent">finished website.</span>
          </h2>
          <p className="mt-8 max-w-[38rem] font-sans text-[clamp(1rem,1.4vw,1.125rem)] leading-[1.75] text-dark-section-muted">
            I&apos;m Ronit, a freelance website developer who works directly
            with business owners. That means fewer handoffs, faster decisions,
            and a website built around how your business actually works.
          </p>
          <p className="mt-5 max-w-[38rem] font-sans text-[clamp(1rem,1.4vw,1.125rem)] leading-[1.75] text-dark-section-muted">
            When the project needs more than development, I can keep the
            supporting marketing, design, and video work moving in the same
            direction.
          </p>
          <ul className="mt-9 flex flex-wrap gap-2">
            {disciplines.map((discipline) => (
              <li
                key={discipline}
                className="rounded-full border border-dark-section-text/20 px-4 py-2.5 font-sans text-xs font-semibold text-dark-section-text/80"
              >
                {discipline}
              </li>
            ))}
          </ul>
          <Button
            href="#contact"
            variant="accent"
            icon="↗"
            className="mt-9 border-accent"
          >
            Tell Me About Your Project
          </Button>
        </div>
      </Container>
    </Section>
  );
}
