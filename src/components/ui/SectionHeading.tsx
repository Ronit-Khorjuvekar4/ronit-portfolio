import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { SectionLabel } from "./SectionLabel";

type HeadingLevel = "h1" | "h2" | "h3";
type TextAlignment = "left" | "center";

const headingClasses = {
  h1: "text-display font-bold",
  h2: "text-heading-2 font-semibold",
  h3: "text-heading-3 font-semibold",
} satisfies Record<HeadingLevel, string>;

export interface SectionHeadingProps {
  alignment?: TextAlignment;
  className?: string;
  description?: ReactNode;
  headingLevel?: HeadingLevel;
  label?: string;
  title: ReactNode;
}

export function SectionHeading({
  alignment = "left",
  className,
  description,
  headingLevel = "h2",
  label,
  title,
}: SectionHeadingProps) {
  const Heading = headingLevel;

  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        alignment === "center" && "items-center text-center",
        className,
      )}
    >
      {label ? <SectionLabel>{label}</SectionLabel> : null}
      <Heading className={cn("font-display", headingClasses[headingLevel])}>
        {title}
      </Heading>
      {description ? (
        <p className="max-w-2xl text-body-large opacity-75">{description}</p>
      ) : null}
    </div>
  );
}
