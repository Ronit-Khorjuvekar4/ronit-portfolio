import type { Project } from "@/types/project";

import { cn } from "@/lib/utils";

export interface ProjectCardProps {
  className?: string;
  project: Project;
}

export function ProjectCard({ className, project }: ProjectCardProps) {
  return (
    <article className={cn("border-t border-brand-border pt-4", className)}>
      <p>{project.category}</p>
      <h3>{project.title}</h3>
      <p>{project.description}</p>
    </article>
  );
}
