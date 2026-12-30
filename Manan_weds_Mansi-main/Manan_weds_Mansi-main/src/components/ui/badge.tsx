import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-full border px-3 py-1 text-sm font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 shadow-sm hover:shadow-md hover:-translate-y-0.5",
  {
    variants: {
      variant: {
        default: "border-amber-300 bg-gradient-to-r from-amber-100 to-amber-200 text-amber-950 hover:from-amber-200 hover:to-amber-300",
        secondary: "border-stone-200 bg-gradient-to-r from-stone-100 to-stone-200 text-stone-800 hover:from-stone-200 hover:to-stone-300",
        destructive: "border-red-300 bg-gradient-to-r from-red-50 to-red-100 text-red-800 hover:from-red-100 hover:to-red-200",
        outline: "border-amber-300 bg-transparent text-amber-800 hover:bg-amber-50",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };