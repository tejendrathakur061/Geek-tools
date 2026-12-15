import type * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const kbdVariants = cva(
  "inline-flex shrink-0 items-center justify-center border border-line-strong/80 border-b-2 bg-secondary/90 font-mono font-medium leading-none text-foreground/80 select-none dark:border-line-strong dark:bg-secondary dark:text-foreground/85",
  {
    variants: {
      size: {
        sm: "h-5 min-w-5 rounded-[4px] px-1.5 text-[10px]",
        md: "h-6 min-w-6 rounded-[5px] px-1.5 text-[11px]",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export function Kbd({
  className,
  size,
  ...props
}: React.ComponentProps<"kbd"> & VariantProps<typeof kbdVariants>) {
  return <kbd data-slot="kbd" className={cn(kbdVariants({ size }), className)} {...props} />;
}
