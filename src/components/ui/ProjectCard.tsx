import Image from "next/image";
import Link from "next/link";

import type { Project } from "@/types/project";

import { cn } from "@/lib/utils";

export interface ProjectCardProps {
  className?: string;
  project: Project;
}

export function ProjectCard({ className, project }: ProjectCardProps) {
  const callToActionClasses =
    "inline-flex min-h-11 items-center gap-2 rounded-full border border-primary px-5 py-3 font-sans text-xs font-bold uppercase leading-none tracking-[0.08em] text-primary";

  return (
    <article
      className={cn(
        "group overflow-hidden rounded-[1.125rem] border border-line bg-surface p-3 transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-primary/30 sm:p-4",
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-background shimmer-hover">
        <Image
          src={project.image}
          alt={`Concept preview for the ${project.title} website`}
          fill
          sizes="(min-width: 768px) 46vw, 100vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
        />
        <span className="absolute left-3 top-3 rounded-full border border-foreground/15 bg-surface/90 px-3 py-2 font-sans text-[0.5625rem] font-bold uppercase tracking-[0.12em] text-foreground backdrop-blur-sm">
          Concept preview
        </span>
      </div>

      <div className="p-4 pb-5 pt-6 sm:p-6 sm:pb-7">
        <div className="flex items-center justify-between gap-4 font-sans text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-muted">
          <span>{project.number} / {project.category}</span>
          <span>{project.year}</span>
        </div>
        <h3 className="mt-5 font-sans text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
          {project.title}
        </h3>
        <p className="mt-4 max-w-[35rem] font-sans text-sm leading-[1.7] text-muted sm:text-[0.9375rem]">
          {project.description}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <span className="rounded-full bg-accent/20 px-3.5 py-2 font-sans text-xs font-semibold text-primary">
            {project.tag}
          </span>
          {project.href ? (
            <Link
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className={callToActionClasses}
              aria-label={`Visit the ${project.title} website (opens in a new tab)`}
            >
              Visit Website <span aria-hidden="true">↗</span>
            </Link>
          ) : (
            <span
              aria-disabled="true"
              title="Project URL to be added"
              className={cn(callToActionClasses, "cursor-not-allowed opacity-55")}
            >
              Website Coming Soon <span aria-hidden="true">↗</span>
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
