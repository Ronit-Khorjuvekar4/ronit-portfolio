import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";

export type ContainerProps = ComponentPropsWithoutRef<"div">;

export function Container({ className, ...props }: ContainerProps) {
  return (
    <div
      className={cn("mx-auto w-full max-w-site px-site-gutter", className)}
      {...props}
    />
  );
}
