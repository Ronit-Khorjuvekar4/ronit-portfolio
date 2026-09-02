import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "text";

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
  primary:
    "border-brand-accent bg-brand-accent text-brand-foreground hover:bg-brand-accent-hover",
  secondary:
    "border-brand-border bg-transparent text-brand-foreground hover:bg-brand-surface-muted",
  text: "border-transparent bg-transparent text-brand-foreground hover:underline",
} satisfies Record<ButtonVariant, string>;

const baseClasses =
  "inline-flex items-center justify-center gap-2 rounded-ui-sm border px-4 py-2 font-sans text-sm font-medium underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-foreground disabled:pointer-events-none disabled:opacity-50";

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
        {icon ? (
          <span aria-hidden="true" className="shrink-0">
            {icon}
          </span>
        ) : null}
        <span>{children}</span>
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
      {icon ? (
        <span aria-hidden="true" className="shrink-0">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
    </button>
  );
}
