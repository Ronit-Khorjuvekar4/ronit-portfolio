import type { Service } from "@/types/service";

import { cn } from "@/lib/utils";

export interface ServiceCardProps {
  className?: string;
  service: Service;
}

export function ServiceCard({ className, service }: ServiceCardProps) {
  return (
    <article className={cn("border-t border-brand-border pt-4", className)}>
      <h3>{service.title}</h3>
      {service.description ? <p>{service.description}</p> : null}
    </article>
  );
}
