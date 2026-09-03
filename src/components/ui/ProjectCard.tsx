import type { Project } from "@/types/project";
import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

export interface ProjectCardProps {
  className?: string;
  project: Project;
  reverse?: boolean;
}

export function ProjectCard({
  className,
  project,
  reverse = false,
}: ProjectCardProps) {
  const imageOrder = reverse ? "xl:order-2" : "xl:order-1";
  const contentOrder = reverse
    ? "xl:order-1 xl:text-right"
    : "xl:order-2";

  return (
    <article
      className={cn(
        "group grid items-center gap-10 xl:grid-cols-[minmax(0,46.25rem)_minmax(16.25rem,1fr)] xl:gap-[clamp(4rem,5.56vw,5rem)]",
        className,
      )}
    >
      <div
        className={cn(
          "relative order-1 aspect-[16/10] w-full overflow-hidden border border-brand-foreground/15 bg-brand-surface shadow-[0_18px_50px_rgba(21,21,21,0.08)]",
          imageOrder,
        )}
      >
        <Image
          src={project.image}
          alt={`Placeholder preview for ${project.title} project`}
          fill
          sizes="(min-width: 1280px) 740px, 100vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
        />
        <span className="absolute bottom-3 left-3 bg-brand-foreground px-3 py-2 font-sans text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-brand-background">
          Concept preview
        </span>
      </div>

      <div className={cn("order-2", contentOrder)}>
        <p className="font-sans text-[0.6875rem] font-semibold uppercase leading-none tracking-[0.16em] text-brand-subtle">
          {project.number} / {project.category}
        </p>
        <h3 className="mt-5 text-balance font-display text-[clamp(2rem,3.06vw,2.75rem)] font-semibold leading-[1.05] tracking-[-0.02em]">
          {project.title}
        </h3>
        <p className="mt-[1.375rem] font-sans text-base leading-[1.65] text-brand-secondary">
          {project.description}
        </p>
        <p
          className={cn(
            "mt-7 flex gap-5 font-sans text-[0.8125rem] leading-none text-brand-subtle",
            reverse && "xl:justify-end",
          )}
        >
          <span>{project.tag}</span>
          <span aria-hidden="true">·</span>
          <span>{project.year}</span>
        </p>
        {project.href ? (
          <Link
            href={project.href}
            className="mt-9 inline-flex items-center gap-2 border-b border-brand-foreground pb-2 font-sans text-sm font-semibold leading-none"
          >
            View Project <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <p className="mt-9 font-sans text-xs font-medium uppercase tracking-[0.12em] text-brand-subtle">
            Case study link coming soon
          </p>
        )}
      </div>
    </article>
  );
}
