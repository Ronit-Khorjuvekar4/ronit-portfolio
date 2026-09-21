import { Container } from "@/components/ui/Container";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { projects } from "@/data/projects";

export function Projects() {
  return (
    <Section
      id="work"
      background="muted"
      className="scroll-mt-28"
    >
      <Container>
        <ScrollReveal className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-end">
          <div>
            <SectionLabel className="text-primary">03 / Selected Work</SectionLabel>
            <h2 className="mt-5 max-w-[12ch] text-balance font-sans text-heading-2 font-semibold leading-heading-2 tracking-heading-2">
              Websites designed to do more than{" "}
              <span className="font-accent text-primary">look good.</span>
            </h2>
          </div>
          <p className="font-sans text-base leading-[1.7] text-muted lg:justify-self-end">
            Explore live websites showing how different businesses can be
            translated into clear, distinctive digital experiences.
          </p>
        </ScrollReveal>

        <div className="mt-[clamp(3.5rem,5.5vw,5rem)] grid gap-6 md:grid-cols-2 lg:gap-8">
          {projects.map((project, idx) => (
            <ScrollReveal key={project.id} delay={idx * 120}>
              <ProjectCard project={project} />
            </ScrollReveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
