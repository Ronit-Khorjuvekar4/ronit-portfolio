import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { services } from "@/data/services";

export function Intro() {
  return (
    <Section id="intro" className="scroll-mt-28">
      <Container>
        <SectionHeader
          number="01"
          label="Approach"
          meta="Built per business, not per template"
        />

        <div className="mt-[2.875rem] grid gap-8 lg:grid-cols-[minmax(0,38.75rem)_minmax(0,1fr)] lg:gap-[clamp(4rem,8.33vw,7.5rem)]">
          <h2 className="max-w-[38.75rem] text-balance font-display text-heading-2 font-semibold leading-heading-2 tracking-heading-2">
            You bring the business. I build the digital version of it.
          </h2>
          <p className="max-w-[34rem] pt-2 font-sans text-[1.0625rem] leading-[1.7] text-brand-secondary">
            Every business is different. A coaching institute does not need
            what a dentist needs. The website should be built around the
            business, its audience and its goals — not around a template that
            happened to be available.
          </p>
        </div>

        <div className="mt-[clamp(4rem,6.25vw,5.625rem)] border-t border-brand-line">
          {services.map((service) => (
            <div
              key={service.id}
              className={
                service.featured
                  ? "flex items-center gap-5 border-b border-brand-line bg-[linear-gradient(90deg,rgba(199,243,107,.22),transparent_60%)] py-8 sm:gap-7 sm:py-[2.125rem]"
                  : "flex items-center gap-5 border-b border-brand-line py-6 sm:gap-7 sm:py-[1.625rem]"
              }
            >
              <span
                className={`w-9 shrink-0 font-display text-[0.8125rem] font-medium leading-none ${service.featured ? "text-brand-muted" : "text-brand-subtle"}`}
              >
                {service.number}
              </span>
              <span
                className={`font-display font-medium leading-none tracking-[-0.02em] ${service.featured ? "text-[clamp(1.75rem,2.64vw,2.375rem)] font-semibold" : "text-[clamp(1.25rem,1.67vw,1.5rem)] text-brand-secondary"}`}
              >
                {service.title}
              </span>
              {service.featured ? (
                <span className="ml-auto hidden font-sans text-[0.8125rem] font-medium leading-none text-brand-muted sm:block">
                  Primary service
                </span>
              ) : null}
            </div>
          ))}
        </div>
      </Container>
    </Section>
  );
}
