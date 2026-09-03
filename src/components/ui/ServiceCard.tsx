import type { Service } from "@/types/service";

import { cn } from "@/lib/utils";

export interface ServiceCardProps {
  className?: string;
  service: Service;
}

export function ServiceCard({ className, service }: ServiceCardProps) {
  if (service.featured) {
    return (
      <article
        className={cn(
          "group flex flex-col gap-10 border border-brand-line bg-brand-surface p-7 transition-colors duration-200 hover:border-brand-foreground/35 sm:p-10 lg:flex-row lg:items-end lg:gap-[3.75rem] lg:p-14",
          className,
        )}
      >
        <div className="min-w-0 flex-1">
          <p className="font-display text-xs font-medium leading-none text-brand-subtle">
            {service.number}
          </p>
          <h3 className="mt-3.5 font-display text-heading-3 font-semibold leading-heading-3 tracking-heading-3">
            {service.title}
          </h3>
          <p className="mt-5 max-w-[32.5rem] font-sans text-base leading-[1.65] text-brand-secondary">
            {service.description}
          </p>
        </div>

        {service.tags ? (
          <ul className="flex max-w-[18.75rem] flex-wrap gap-2 lg:w-[18.75rem] lg:shrink-0">
            {service.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-brand-foreground/20 px-3.5 py-2.5 font-sans text-xs font-medium leading-none text-brand-secondary"
              >
                {tag}
              </li>
            ))}
          </ul>
        ) : null}

        <span
          aria-hidden="true"
          className="flex size-[3.25rem] shrink-0 items-center justify-center self-end rounded-full border border-brand-foreground bg-brand-accent text-base transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 lg:self-auto"
        >
          ↗
        </span>
      </article>
    );
  }

  return (
    <article
      className={cn(
        "group grid gap-4 border-x border-b border-brand-line px-7 py-7 transition-colors duration-200 hover:bg-brand-surface sm:grid-cols-[1.5rem_minmax(15rem,21.25rem)_minmax(0,1fr)_auto] sm:items-center sm:gap-8 sm:px-10 lg:gap-[3.75rem] lg:px-14 lg:py-[2.125rem]",
        className,
      )}
    >
      <p className="font-display text-xs font-medium leading-none text-brand-subtle">
        {service.number}
      </p>
      <h3 className="font-display text-[clamp(1.5rem,2vw,1.75rem)] font-medium leading-[1.1] tracking-[-0.02em]">
        {service.title}
      </h3>
      <p className="max-w-[34rem] font-sans text-[0.9375rem] leading-[1.6] text-brand-secondary sm:col-auto">
        {service.description}
      </p>
      <span
        aria-hidden="true"
        className="justify-self-end text-[0.9375rem] text-brand-subtle transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      >
        ↗
      </span>
    </article>
  );
}
