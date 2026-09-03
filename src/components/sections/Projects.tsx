import { Container } from "@/components/ui/Container";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { projects } from "@/data/projects";

export function Projects() {
  return (
    <Section id="work" background="muted" spacing="none" className="scroll-mt-28 py-[var(--section-space)]">
      <Container>
        <SectionHeader
          number="04"
          label="Selected work"
          meta="Four projects"
        />
        <h2 className="mb-[clamp(4rem,5.56vw,5rem)] mt-[2.875rem] text-balance font-display text-heading-2 font-semibold leading-heading-2 tracking-heading-2">
          Sites already doing the work.
        </h2>
        <div>
          {projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              reverse={index % 2 === 1}
              className={
                index === projects.length - 1
                  ? undefined
                  : "mb-[clamp(5.5rem,9.03vw,8.125rem)]"
              }
            />
          ))}
        </div>
      </Container>
    </Section>
  );
}
