import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "p-4 bg-white rounded-2xl shadow-xl shadow-amber-900/5 border border-amber-100/50",
        className
      )}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-6 sm:space-y-0",
        month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center mb-2",
        caption_label: "text-base font-serif font-bold text-amber-950 tracking-wide",
        nav: "space-x-1 flex items-center",
        nav_button: cn(
          buttonVariants({ variant: "outline" }),
          "h-8 w-8 bg-transparent p-0 border-amber-200 text-amber-700 hover:bg-amber-100 hover:text-amber-900 transition-colors rounded-full"
        ),
        nav_button_previous: "absolute left-1",
        nav_button_next: "absolute right-1",
        table: "w-full border-collapse space-y-1",
        head_row: "flex mb-2",
        head_cell: "text-amber-600/80 rounded-md w-9 font-semibold text-[0.8rem] uppercase tracking-wider",
        row: "flex w-full mt-1",
        cell: cn(
          "h-9 w-9 text-center text-sm p-0 relative focus-within:relative focus-within:z-20",
          "[&:has([aria-selected].day-range-end)]:rounded-r-full",
          "[&:has([aria-selected].day-outside)]:bg-amber-50",
          "[&:has([aria-selected])]:bg-amber-50",
          "first:[&:has([aria-selected])]:rounded-l-full",
          "last:[&:has([aria-selected])]:rounded-r-full"
        ),
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "h-9 w-9 p-0 font-medium rounded-full aria-selected:opacity-100 transition-all duration-200"
        ),
        day_range_end: "day-range-end",
        day_selected:
          "bg-gradient-to-br from-amber-400 to-amber-600 text-white hover:from-amber-500 hover:to-amber-700 hover:text-white focus:from-amber-500 focus:to-amber-700 focus:text-white shadow-md shadow-amber-500/30",
        day_today: "bg-amber-100/50 text-amber-950 font-bold border border-amber-300",
        day_outside:
          "day-outside text-stone-400 opacity-50 aria-selected:bg-amber-50/50 aria-selected:text-stone-400 aria-selected:opacity-30",
        day_disabled: "text-stone-300 opacity-50 cursor-not-allowed",
        day_range_middle:
          "aria-selected:bg-amber-100 aria-selected:text-amber-900 aria-selected:rounded-none",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: ({ ..._props }) => <ChevronLeft className="h-4 w-4" />,
        IconRight: ({ ..._props }) => <ChevronRight className="h-4 w-4" />,
      }}
      {...props}
    />
  );
}
Calendar.displayName = "Calendar";

export { Calendar };