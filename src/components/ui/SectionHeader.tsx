import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  dark?: boolean;
  label: string;
  meta: string;
  number: string;
}

export function SectionHeader({
  dark = false,
  label,
  meta,
  number,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 border-t pt-[1.375rem]",
        dark ? "border-brand-line-dark" : "border-brand-line",
      )}
    >
      <p
        className={cn(
          "flex gap-3.5 font-sans text-[0.6875rem] font-semibold uppercase leading-none tracking-[0.18em]",
          dark ? "text-brand-on-dark/50" : "text-brand-muted",
        )}
      >
        <span>{number}</span>
        <span>{label}</span>
      </p>
      <p
        className={cn(
          "font-sans text-[0.78125rem] leading-none",
          dark ? "text-brand-on-dark/40" : "text-brand-subtle",
        )}
      >
        {meta}
      </p>
    </div>
  );
}
