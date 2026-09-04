import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";

export type SectionBackground = "default" | "muted" | "dark" | "accent";
export type SectionSpacing = "none" | "compact" | "default";

export type SectionProps = ComponentPropsWithoutRef<"section"> & {
  background?: SectionBackground;
  spacing?: SectionSpacing;
};

const backgroundClasses = {
  default: "bg-background text-foreground",
  muted: "bg-surface-soft text-foreground",
  dark: "bg-dark-section text-dark-section-text",
  accent: "bg-accent-tint text-foreground",
} satisfies Record<SectionBackground, string>;

const spacingClasses = {
  none: "",
  compact: "py-12 sm:py-16",
  default: "py-[var(--section-space)]",
} satisfies Record<SectionSpacing, string>;

export function Section({
  background = "default",
  className,
  spacing = "default",
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(
        backgroundClasses[background],
        spacingClasses[spacing],
        className,
      )}
      {...props}
    />
  );
}
