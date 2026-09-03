import { Container } from "@/components/ui/Container";
import { ServiceCard } from "@/components/ui/ServiceCard";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { services } from "@/data/services";

export function Services() {
  return (
    <Section id="services" spacing="none" className="scroll-mt-28 pb-[var(--section-space)]">
      <Container>
        <SectionHeader
          number="02"
          label="Services"
          meta="Four capabilities, one point of contact"
        />
        <h2 className="my-[clamp(2.875rem,4.17vw,3.75rem)] max-w-[50rem] text-balance font-display text-heading-2 font-semibold leading-heading-2 tracking-heading-2">
          What I can take off your hands.
        </h2>
        <div>
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </Container>
    </Section>
  );
}
