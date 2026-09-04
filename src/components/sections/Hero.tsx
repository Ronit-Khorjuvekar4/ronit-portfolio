import Image from "next/image";

import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";

export function Hero() {
  return (
    <Section id="top" spacing="none" className="scroll-mt-28 overflow-hidden">
      <Container className="grid gap-14 pb-[clamp(5rem,8vw,7.5rem)] pt-[clamp(2.75rem,6vw,5.5rem)] lg:grid-cols-[minmax(0,0.92fr)_minmax(28rem,1.08fr)] lg:items-center lg:gap-10 xl:min-h-[45rem] xl:gap-20">
        <div className="relative z-10">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-surface px-4 py-2 font-sans text-[0.6875rem] font-bold uppercase leading-none tracking-[0.14em] text-primary">
            <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
            Freelance Website Developer
          </p>
          <h1 className="mt-7 max-w-[11ch] text-balance font-sans text-[clamp(3rem,6.1vw,5.75rem)] font-bold leading-[0.94] tracking-[-0.055em]">
            I build websites that work for{" "}
            <span className="font-accent text-[1.06em] text-primary">
              your business.
            </span>
          </h1>
          <p className="mt-8 max-w-[31rem] font-sans text-[clamp(1rem,1.35vw,1.125rem)] leading-[1.7] text-muted">
            Clear, responsive websites shaped around your offer, your audience,
            and the next action you want customers to take.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button href="#contact" variant="primary" icon="↗" className="w-full sm:w-auto">
              Start a Project
            </Button>
            <Button href="#work" variant="secondary" icon="↓" className="w-full sm:w-auto">
              See My Work
            </Button>
          </div>
          <p className="mt-8 flex items-center gap-2.5 font-sans text-xs font-semibold text-muted">
            <span aria-hidden="true" className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-50" />
              <span className="relative inline-flex size-2.5 rounded-full bg-accent" />
            </span>
            Currently available for freelance projects
          </p>
        </div>

        <div
          aria-label="Responsive website development mockup"
          role="img"
          className="relative mx-auto h-[clamp(24rem,79vw,38rem)] w-full max-w-[44rem] lg:h-[35rem] lg:max-w-none"
        >
          <div className="absolute right-[1%] top-[2%] size-[79%] rounded-[48%_52%_42%_58%/52%_38%_62%_48%] bg-accent sm:size-[78%]" />
          <div className="absolute left-[2%] top-[14%] rotate-[-8deg] rounded-full border border-primary/25 bg-surface px-4 py-2 font-sans text-[0.625rem] font-bold uppercase tracking-[0.14em] text-primary shadow-[0_10px_24px_var(--shadow-color-soft)]">
            Design + code
          </div>
          <div className="absolute right-0 top-[10%] w-[91%] overflow-hidden rounded-2xl border border-primary/25 bg-surface p-2 shadow-[0_24px_70px_var(--shadow-color-strong)] sm:w-[88%] sm:p-3">
            <div className="flex h-8 items-center gap-1.5 px-1 sm:h-9">
              <span className="size-2 rounded-full bg-accent" />
              <span className="size-2 rounded-full bg-primary/25" />
              <span className="size-2 rounded-full bg-primary/25" />
              <span className="ml-2 h-3 w-[46%] rounded-full bg-surface-soft" />
            </div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-surface-soft">
              <Image
                src="/images/projects/practice-architects-placeholder.svg"
                alt="Concept preview of the Practice Architects website"
                fill
                preload
                sizes="(min-width: 1024px) 48vw, 88vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="absolute bottom-[1%] left-[1%] w-[29%] min-w-[6.75rem] max-w-[11rem] rotate-[4deg] rounded-[1.5rem] border border-primary/30 bg-surface p-1.5 shadow-[0_20px_48px_var(--shadow-color-strong)] sm:p-2">
            <div className="relative aspect-[9/17] overflow-hidden rounded-[1.1rem] bg-surface-soft">
              <Image
                src="/images/projects/onlyeducation-placeholder.svg"
                alt="Concept preview of the OnlyEducation website on mobile"
                fill
                sizes="176px"
                className="object-cover object-left"
              />
            </div>
          </div>

          <div className="absolute bottom-[6%] right-[3%] flex size-[4.75rem] rotate-[9deg] items-center justify-center rounded-full border border-primary bg-primary text-center font-sans text-[0.55rem] font-bold uppercase leading-[1.35] tracking-[0.12em] text-dark-section-text sm:size-24 sm:text-[0.625rem]">
            Responsive
            <br />
            by default
          </div>
          <span className="absolute bottom-[2%] right-[29%] text-3xl text-primary" aria-hidden="true">
            ✦
          </span>
        </div>
      </Container>
    </Section>
  );
}
