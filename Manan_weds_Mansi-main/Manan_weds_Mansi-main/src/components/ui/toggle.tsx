import * as React from "react";
import * as TogglePrimitive from "@radix-ui/react-toggle";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const toggleVariants = cva(
  "inline-flex items-center justify-center rounded-full text-sm font-semibold ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-transparent hover:bg-amber-50 hover:text-amber-900 data-[state=on]:bg-gradient-to-r data-[state=on]:from-amber-100 data-[state=on]:to-amber-200 data-[state=on]:text-amber-950 data-[state=on]:shadow-sm",
        outline: "border-2 border-amber-200/60 bg-transparent text-amber-900 hover:bg-amber-50 hover:border-amber-300 data-[state=on]:border-amber-400 data-[state=on]:bg-amber-50",
      },
      size: {
        default: "h-10 px-5",
        sm: "h-9 px-4",
        lg: "h-11 px-6",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

const Toggle = React.forwardRef<
  React.ElementRef<typeof TogglePrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>
>(({ className, variant, size, ...props }, ref) => (
  <TogglePrimitive.Root 
    ref={ref} 
    className={cn(toggleVariants({ variant, size, className }))} 
    {...props} 
  />
));

Toggle.displayName = TogglePrimitive.Root.displayName;

export { Toggle, toggleVariants };