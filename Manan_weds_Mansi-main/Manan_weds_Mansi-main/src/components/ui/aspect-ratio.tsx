import * as React from "react";
import * as AspectRatioPrimitive from "@radix-ui/react-aspect-ratio";
import { cn } from "@/lib/utils";

const AspectRatio = React.forwardRef<
  React.ElementRef<typeof AspectRatioPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof AspectRatioPrimitive.Root>
>(({ className, children, ...props }, ref) => (
  <AspectRatioPrimitive.Root
    ref={ref}
    className={cn(
      // Basic styling, rounded corners, and smooth transition
      "group relative overflow-hidden rounded-2xl bg-stone-100 shadow-md transition-all duration-500 ease-in-out",
      // Hover effects: Shadow deepens slightly
      "hover:shadow-xl",
      // Directly targeting images and videos inside to add hover zoom effect
      "[&>img]:h-full [&>img]:w-full [&>img]:object-cover [&>img]:transition-transform [&>img]:duration-700 [&>img]:ease-out [&>img]:group-hover:scale-105",
      "[&>video]:h-full [&>video]:w-full [&>video]:object-cover [&>video]:transition-transform [&>video]:duration-700 [&>video]:ease-out [&>video]:group-hover:scale-105",
      className
    )}
    {...props}
  >
    {children}
    {/* Subtle Royal Golden Overlay on Hover */}
    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
  </AspectRatioPrimitive.Root>
));

AspectRatio.displayName = "AspectRatio";

export { AspectRatio };