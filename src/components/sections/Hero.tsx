import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import Image from "next/image";

export function Hero() {
  return (
    <Section id="top" spacing="none" className="scroll-mt-28">
      <Container className="grid gap-14 pb-[clamp(5rem,8vw,7.5rem)] pt-[clamp(3.5rem,6vw,5.5rem)] xl:min-h-[48rem] xl:grid-cols-[minmax(31rem,38.75rem)_minmax(0,1fr)] xl:items-center xl:gap-20">
        <div className="pt-2 xl:pt-10">
          <p className="font-sans text-label font-semibold uppercase leading-label tracking-label text-brand-muted">
            Freelance Website Developer
          </p>
          <h1 className="mt-8 max-w-[12ch] text-balance font-display text-display font-semibold leading-display tracking-display">
            Websites that work as hard as your business.
          </h1>
          <p className="mt-9 max-w-[29.375rem] font-sans text-body-large leading-[1.6] text-brand-secondary">
            I build responsive, user-focused websites tailored to your business,
            your audience, and your actual requirements.
          </p>
          <div className="mt-11 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap">
            <Button href="#contact" variant="primary" icon="→" className="w-full sm:w-auto">
              Start a Project
            </Button>
            <Button href="#work" variant="secondary" className="w-full sm:w-auto">
              See My Work
            </Button>
          </div>
          <p className="mt-10 flex items-center gap-2.5 font-sans text-[0.78125rem] font-medium leading-none text-brand-muted">
            <span
              aria-hidden="true"
              className="size-2 rounded-full border border-brand-foreground/25 bg-brand-accent"
            />
            Currently available for freelance projects
          </p>
        </div>

        <div
          aria-label="Responsive client website preview placeholders"
          role="img"
          className="relative mx-auto h-[clamp(22rem,72vw,31rem)] w-full max-w-[42rem] xl:h-[35rem] xl:max-w-none"
        >
          <p className="absolute left-[22%] top-0 font-sans text-[0.6875rem] font-semibold uppercase leading-none tracking-[0.16em] text-brand-subtle/75 xl:left-[9.375rem]">
            Responsive
          </p>

          <div className="absolute right-0 top-8 w-[94%] overflow-hidden border border-[#cfccc4] bg-brand-surface shadow-[0_22px_55px_rgba(21,21,21,0.12)] sm:w-[90%] xl:w-[min(100%,37.5rem)]">
            <div className="flex h-[2.125rem] items-center gap-1.5 border-b border-[#e2e0d9] px-3">
              <span className="size-2 rounded-full bg-brand-border" />
              <span className="size-2 rounded-full bg-brand-border" />
              <span className="size-2 rounded-full bg-brand-border" />
              <span className="ml-2.5 h-3.5 w-full max-w-[13.75rem] rounded-full bg-[#efede7]" />
            </div>
            <div className="relative aspect-[600/352] overflow-hidden bg-[#dedbd3]">
              <Image
                src="/images/projects/practice-architects-placeholder.svg"
                alt="Placeholder preview for Practice Architects project"
                fill
                priority
                sizes="(min-width: 1280px) 600px, (min-width: 640px) 70vw, 90vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="absolute bottom-8 left-0 w-[7.5rem] rounded-[1.125rem] border border-[#cfccc4] bg-brand-surface p-1.5 shadow-[0_16px_40px_rgba(21,21,21,0.16)] sm:bottom-12 sm:w-[10.25rem] xl:bottom-20">
            <div className="relative aspect-[9/16] overflow-hidden rounded-[0.75rem] bg-brand-soft">
              <Image
                src="/images/projects/onlyeducation-placeholder.svg"
                alt="Placeholder preview for OnlyEducation project on mobile"
                fill
                sizes="164px"
                className="object-cover object-left"
              />
            </div>
          </div>

          <p className="absolute bottom-0 right-[10%] flex gap-5 font-sans text-[0.6875rem] font-semibold uppercase leading-none tracking-[0.16em] text-brand-subtle/75 xl:bottom-11 xl:right-24">
            <span>Design</span>
            <span>Code</span>
          </p>
        </div>
      </Container>
    </Section>
  );
}
