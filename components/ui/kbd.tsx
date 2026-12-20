import type * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const kbdVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-md border border-[#e5e5e5] dark:border-[#334155] bg-[#f5f5f5] dark:bg-[#334155] font-medium leading-none text-[#707375] dark:text-[#94a3b8] select-none",
  {
    variants: {
      size: {
        sm: "h-6 min-w-6 px-1.5 text-[10px]",
        md: "h-7 min-w-7 px-1.5 text-[11px]",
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
