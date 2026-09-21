import type { Service } from "@/types/service";

import { Button } from "@/components/ui/Button";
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
          "relative isolate grid overflow-hidden rounded-[1.125rem] border border-primary/15 bg-primary text-dark-section-text shadow-[0_18px_55px_var(--shadow-color-soft)] lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.78fr)]",
          className,
        )}
      >
        <div className="relative z-10 p-7 sm:p-10 lg:p-14">
          <p className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-accent">
            {service.number} / Primary service
          </p>
          <h3 className="mt-6 max-w-[8ch] text-balance font-sans text-[clamp(2.75rem,5vw,5rem)] font-semibold leading-[0.96] tracking-[-0.05em]">
            {service.title}
          </h3>
          <p className="mt-7 max-w-[34rem] font-sans text-base leading-[1.7] text-dark-section-muted sm:text-lg">
            {service.description}
          </p>
          {service.tags ? (
            <ul className="mt-8 flex max-w-[37rem] flex-wrap gap-2">
              {service.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-dark-section-text/25 bg-dark-section-text/5 px-3.5 py-2.5 font-sans text-xs font-semibold leading-none text-dark-section-text/80"
                >
                  {tag}
                </li>
              ))}
            </ul>
          ) : null}
          <Button
            href="#contact"
            variant="accent"
            icon="↗"
            className="mt-9 border-accent"
          >
            Discuss Your Website
          </Button>
        </div>

        <div className="relative shimmer-hover min-h-[20rem] overflow-hidden bg-accent p-7 sm:min-h-[25rem] sm:p-10 lg:min-h-full">
          <div className="absolute -right-16 -top-16 size-48 rounded-full border-[2rem] border-primary/10" />
          <div className="relative mx-auto mt-5 max-w-[25rem] rotate-[2deg] overflow-hidden rounded-xl border border-foreground/20 bg-surface p-2 shadow-[0_24px_55px_rgb(28_33_28_/_0.22)] lg:mt-16">
            <div className="flex h-7 items-center gap-1.5 px-1">
              <span className="size-1.5 rounded-full bg-primary" />
              <span className="size-1.5 rounded-full bg-primary/30" />
              <span className="ml-2 h-2 w-2/5 rounded-full bg-surface-soft" />
            </div>
            <div className="rounded-lg bg-background p-5">
              <div className="h-3 w-1/3 rounded-full bg-primary/20" />
              <div className="mt-7 h-8 w-4/5 rounded-sm bg-primary" />
              <div className="mt-2 h-8 w-3/5 rounded-sm bg-primary" />
              <div className="mt-6 h-2 w-full rounded-full bg-border" />
              <div className="mt-2 h-2 w-4/5 rounded-full bg-border" />
              <div className="mt-7 grid grid-cols-3 gap-2">
                <span className="h-16 rounded-md bg-accent/45" />
                <span className="h-16 rounded-md bg-primary/15" />
                <span className="h-16 rounded-md bg-primary/15" />
              </div>
            </div>
          </div>
          <div className="absolute bottom-7 right-7 rounded-full border border-primary bg-surface px-4 py-2 font-sans text-[0.625rem] font-bold uppercase tracking-[0.12em] text-primary">
            Built to convert
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={cn(
        "group shimmer-hover flex min-h-[17rem] flex-col rounded-[1.125rem] border border-line bg-surface p-7 transition-[border-color,transform] duration-200 hover:-translate-y-1 hover:border-primary/35 sm:p-8",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <p className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-muted">
          {service.number}
        </p>
        <span
          aria-hidden="true"
          className="flex size-10 items-center justify-center rounded-full bg-accent text-sm text-primary transition-transform group-hover:rotate-45"
        >
          ↗
        </span>
      </div>
      <h3 className="mt-auto max-w-[11ch] pt-10 font-sans text-[clamp(1.5rem,2.3vw,2rem)] font-semibold leading-[1.08] tracking-[-0.03em]">
        {service.title}
      </h3>
      <p className="mt-4 font-sans text-sm leading-[1.65] text-muted">
        {service.description}
      </p>
    </article>
  );
}
