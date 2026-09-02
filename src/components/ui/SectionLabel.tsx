import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";

export type SectionLabelProps = ComponentPropsWithoutRef<"p">;

export function SectionLabel({ className, ...props }: SectionLabelProps) {
  return (
    <p
      className={cn(
        "font-sans text-label font-semibold uppercase tracking-label",
        className,
      )}
      {...props}
    />
  );
}
