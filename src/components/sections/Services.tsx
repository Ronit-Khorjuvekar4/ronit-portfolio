import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ServiceCard } from "@/components/ui/ServiceCard";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { services } from "@/data/services";

export function Services() {
  const [featuredService, ...secondaryServices] = services;

  return (
    <Section id="services" className="scroll-mt-28">
      <Container>
        <ScrollReveal className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-end">
          <div>
            <SectionLabel className="text-primary">01 / Services</SectionLabel>
            <h2 className="mt-5 max-w-[12ch] text-balance font-sans text-heading-2 font-semibold leading-heading-2 tracking-heading-2">
              The work your business needs to{" "}
              <span className="font-accent text-primary">move forward.</span>
            </h2>
          </div>
          <p className="max-w-[32rem] font-sans text-base leading-[1.7] text-muted lg:justify-self-end">
            One point of contact for the website first, plus the supporting
            creative work that helps it make a stronger impression.
          </p>
        </ScrollReveal>

        <div className="mt-[clamp(3.5rem,5vw,4.75rem)]">
          <ScrollReveal>
            <ServiceCard service={featuredService} />
          </ScrollReveal>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {secondaryServices.map((service, idx) => (
              <ScrollReveal key={service.id} delay={idx * 100}>
                <ServiceCard service={service} />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
