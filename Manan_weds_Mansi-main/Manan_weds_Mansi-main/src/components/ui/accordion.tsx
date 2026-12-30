import * as React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

const Accordion = AccordionPrimitive.Root;

const AccordionItem = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(({ className, ...props }, ref) => (
  <AccordionPrimitive.Item
    ref={ref}
    className={cn(
      "relative border border-transparent rounded-xl mb-3 overflow-hidden transition-all duration-500 ease-in-out",
      "hover:bg-amber-50/40 data-[state=open]:bg-amber-50/60 data-[state=open]:border-amber-100 data-[state=open]:shadow-md",
      "data-[state=open]:before:absolute data-[state=open]:before:left-0 data-[state=open]:before:top-0 data-[state=open]:before:bottom-0 data-[state=open]:before:w-1.5 data-[state=open]:before:bg-[#70152C] data-[state=open]:before:rounded-l-xl",
      className
    )}
    {...props}
  />
));
AccordionItem.displayName = "AccordionItem";

const AccordionTrigger = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Header className="flex">
    <AccordionPrimitive.Trigger
      ref={ref}
      className={cn(
        "flex flex-1 items-center justify-between py-5 px-4 text-base font-medium transition-all duration-300 group",
        "hover:text-amber-700 data-[state=open]:text-amber-800 data-[state=open]:font-semibold",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2",
        className
      )}
      {...props}
    >
      <span className="flex items-center gap-3 text-left leading-relaxed">
        {children}
      </span>
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/60 group-hover:bg-amber-100/80 transition-colors duration-300 group-data-[state=open]:bg-[#70152C]/10">
        <ChevronDown className="h-5 w-5 text-amber-600 transition-transform duration-500 ease-in-out group-hover:translate-y-0.5 group-data-[state=open]:rotate-180 group-data-[state=open]:text-[#70152C]" />
      </div>
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
));
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName;

const AccordionContent = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Content
    ref={ref}
    className={cn(
      "overflow-hidden text-sm transition-all duration-300",
      "data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
    )}
    {...props}
  >
    <div 
      className={cn(
        "pb-5 pt-0 px-4 text-stone-600 leading-relaxed",
        "data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:slide-in-from-top-2 data-[state=open]:duration-500", 
        className
      )}
    >
      {children}
    </div>
  </AccordionPrimitive.Content>
));

AccordionContent.displayName = AccordionPrimitive.Content.displayName;

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };