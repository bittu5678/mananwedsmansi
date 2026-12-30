import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const labelVariants = cva(
  "mb-1.5 inline-block text-sm font-semibold tracking-wide text-amber-950 transition-colors duration-300 peer-disabled:cursor-not-allowed peer-disabled:opacity-70 hover:text-amber-800",
  {
    variants: {
      variant: {
        default: "",
        destructive: "text-rose-600 hover:text-rose-700",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & VariantProps<typeof labelVariants>
>(({ className, variant, ...props }, ref) => (
  <LabelPrimitive.Root 
    ref={ref} 
    className={cn(
      labelVariants({ variant }), 
      // Automatically add a golden/red star for required inputs
      "peer-required:after:content-['*'] peer-required:after:ml-1 peer-required:after:text-amber-600 peer-required:after:font-bold",
      className
    )} 
    {...props} 
  />
));
Label.displayName = LabelPrimitive.Root.displayName;

export { Label };