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

        <div className="relative mx-auto h-[clamp(27rem,105vw,38rem)] w-full max-w-[44rem] sm:h-[38rem] lg:h-[35rem] lg:max-w-none">
          <div
            aria-hidden="true"
            className="animate-ambient-pulse absolute right-[3%] top-[11%] size-[72%] rounded-full bg-accent sm:right-0 sm:top-[7%] sm:size-[76%]"
          />

          <div className="hero-floating absolute left-0 top-[1%] z-20 rounded-xl border border-primary/20 bg-surface px-3.5 py-2.5 shadow-[0_12px_30px_var(--shadow-color-soft)] sm:left-[2%] sm:top-[4%] sm:px-4">
            <p className="font-sans text-[0.5rem] font-bold uppercase leading-none tracking-[0.17em] text-muted sm:text-[0.5625rem]">
              Primary service
            </p>
            <p className="mt-1.5 font-sans text-[0.6875rem] font-bold uppercase leading-none tracking-[0.08em] text-primary sm:text-xs">
              Website Development
            </p>
          </div>

          <div className="hero-asset-desktop absolute right-0 top-[14%] z-10 aspect-[1200/760] w-[96%] overflow-hidden rounded-[clamp(0.75rem,2vw,1.25rem)] shadow-[0_26px_75px_var(--shadow-color-strong)] sm:top-[13%] sm:w-[91%]">
            <Image
              src="/images/hero/website-desktop.svg"
              alt="Fictional business website displayed in a desktop browser"
              fill
              preload
              sizes="(min-width: 1024px) 48vw, (min-width: 640px) 86vw, 96vw"
              className="object-contain"
            />
          </div>

          <div className="hero-asset-mobile absolute bottom-[1%] left-[1%] z-20 aspect-[1/2] w-[27%] min-w-[5.75rem] max-w-[9.5rem] rotate-[-3deg] drop-shadow-[0_20px_28px_rgb(28_33_28_/_0.22)] sm:bottom-[2%] sm:left-[3%] sm:w-[24%]">
            <Image
              src="/images/hero/website-mobile.svg"
              alt="The same fictional business website adapted to a mobile screen"
              fill
              sizes="152px"
              className="object-contain"
            />
          </div>

          <div className="hero-floating absolute bottom-[6%] right-0 z-20 rounded-xl border border-primary/20 bg-primary px-3.5 py-3 text-dark-section-text shadow-[0_14px_34px_var(--shadow-color-medium)] sm:bottom-[5%] sm:right-[2%] sm:px-4">
            <p className="font-sans text-[0.5625rem] font-bold uppercase leading-none tracking-[0.15em] text-accent">
              100% responsive
            </p>
            <p className="mt-2 font-sans text-[0.625rem] font-semibold leading-none text-dark-section-text/75 sm:text-[0.6875rem]">
              &lt;/&gt; 360 · 768 · 1440
            </p>
          </div>

          <div
            aria-hidden="true"
            className="absolute right-[2%] top-[8%] z-20 hidden items-center gap-2 font-sans text-[0.5625rem] font-bold text-primary sm:flex"
          >
            <span className="h-px w-10 bg-primary/35" />
            1440 PX
          </div>
          <span
            aria-hidden="true"
            className="absolute bottom-[2%] right-[34%] text-2xl text-primary sm:text-3xl"
          >
            ✦
          </span>
        </div>
      </Container>
    </Section>
  );
}
