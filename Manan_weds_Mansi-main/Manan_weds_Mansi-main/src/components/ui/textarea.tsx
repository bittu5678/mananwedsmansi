import * as React from "react";

import { cn } from "@/lib/utils";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[100px] w-full rounded-xl border-2 border-amber-100/60 bg-white px-4 py-3 text-base text-amber-950 shadow-sm transition-all duration-300",
        "placeholder:text-stone-400",
        "hover:border-amber-200 hover:shadow-md",
        "focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-100",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-stone-50",
        "md:text-sm",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };