import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

import { cn } from "@/lib/utils";

export type ButtonVariant = "accent" | "primary" | "secondary" | "text";

type ButtonBaseProps = {
  children: ReactNode;
  className?: string;
  icon?: ReactNode;
  variant?: ButtonVariant;
};

type ButtonLinkProps = ButtonBaseProps &
  Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    "children" | "className" | "href"
  > & {
    href: string;
    external?: boolean;
  };

type ButtonActionProps = ButtonBaseProps &
  Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "children" | "className"
  > & {
    href?: never;
    external?: never;
  };

export type ButtonProps = ButtonLinkProps | ButtonActionProps;

const variantClasses = {
  accent:
    "border-foreground bg-accent text-foreground hover:bg-accent-hover",
  primary:
    "border-primary bg-primary text-dark-section-text hover:border-primary-hover hover:bg-primary-hover",
  secondary:
    "border-primary/45 bg-transparent text-primary hover:border-primary hover:bg-surface",
  text: "border-transparent bg-transparent text-foreground hover:text-primary-soft",
} satisfies Record<ButtonVariant, string>;

const baseClasses =
  "group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border px-6 py-3 font-sans text-sm font-semibold leading-none transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-50 sm:px-[1.875rem] sm:py-[1.125rem]";

export function Button(props: ButtonProps) {
  if ("href" in props && typeof props.href === "string") {
    const {
      children,
      className,
      external = false,
      href,
      icon,
      rel,
      target,
      variant = "primary",
      ...linkProps
    } = props;
    const classes = cn(baseClasses, variantClasses[variant], className);
    const content = (
      <>
        <span>{children}</span>
        {icon ? (
          <span
            aria-hidden="true"
            className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
          >
            {icon}
          </span>
        ) : null}
      </>
    );

    if (external) {
      const resolvedTarget = target ?? "_blank";

      return (
        <a
          {...linkProps}
          className={classes}
          href={href}
          rel={
            rel ??
            (resolvedTarget === "_blank" ? "noopener noreferrer" : undefined)
          }
          target={resolvedTarget}
        >
          {content}
        </a>
      );
    }

    return (
      <Link
        {...linkProps}
        className={classes}
        href={href}
        rel={rel}
        target={target}
      >
        {content}
      </Link>
    );
  }

  const {
    children,
    className,
    icon,
    type = "button",
    variant = "primary",
    ...buttonProps
  } = props;

  return (
    <button
      {...buttonProps}
      className={cn(baseClasses, variantClasses[variant], className)}
      type={type}
    >
      <span>{children}</span>
      {icon ? (
        <span
          aria-hidden="true"
          className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
        >
          {icon}
        </span>
      ) : null}
    </button>
  );
}
