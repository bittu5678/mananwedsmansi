import * as React from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";
import { ButtonProps, buttonVariants } from "@/components/ui/button";

const Pagination = ({ className, ...props }: React.ComponentProps<"nav">) => (
  <nav
    role="navigation"
    aria-label="pagination"
    className={cn("mx-auto flex w-full justify-center", className)}
    {...props}
  />
);
Pagination.displayName = "Pagination";

const PaginationContent = React.forwardRef<HTMLUListElement, React.ComponentProps<"ul">>(
  ({ className, ...props }, ref) => (
    <ul ref={ref} className={cn("flex flex-row items-center gap-2 sm:gap-3", className)} {...props} />
  ),
);
PaginationContent.displayName = "PaginationContent";

const PaginationItem = React.forwardRef<HTMLLIElement, React.ComponentProps<"li">>(({ className, ...props }, ref) => (
  <li ref={ref} className={cn("", className)} {...props} />
));
PaginationItem.displayName = "PaginationItem";

type PaginationLinkProps = {
  isActive?: boolean;
} & Pick<ButtonProps, "size"> &
  React.ComponentProps<"a">;

const PaginationLink = ({ className, isActive, size = "icon", ...props }: PaginationLinkProps) => (
  <a
    aria-current={isActive ? "page" : undefined}
    className={cn(
      buttonVariants({
        variant: isActive ? "default" : "ghost",
        size,
      }),
      "rounded-full transition-all duration-300 font-semibold",
      isActive 
        ? "bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-md shadow-amber-500/30 hover:from-amber-500 hover:to-amber-700 hover:shadow-lg" 
        : "text-amber-900 hover:bg-amber-100/60 hover:text-amber-950",
      className,
    )}
    {...props}
  />
);
PaginationLink.displayName = "PaginationLink";

const PaginationPrevious = ({ className, ...props }: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink 
    aria-label="Go to previous page" 
    size="default" 
    className={cn(
      "gap-2 pl-3 border border-amber-200/60 bg-white/50 backdrop-blur-sm text-amber-900 hover:bg-amber-500 hover:text-white hover:border-amber-500 shadow-sm group transition-all duration-300", 
      className
    )} 
    {...props}
  >
    <ChevronLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
    <span className="hidden sm:inline">Previous</span>
  </PaginationLink>
);
PaginationPrevious.displayName = "PaginationPrevious";

const PaginationNext = ({ className, ...props }: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink 
    aria-label="Go to next page" 
    size="default" 
    className={cn(
      "gap-2 pr-3 border border-amber-200/60 bg-white/50 backdrop-blur-sm text-amber-900 hover:bg-amber-500 hover:text-white hover:border-amber-500 shadow-sm group transition-all duration-300", 
      className
    )} 
    {...props}
  >
    <span className="hidden sm:inline">Next</span>
    <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
  </PaginationLink>
);
PaginationNext.displayName = "PaginationNext";

const PaginationEllipsis = ({ className, ...props }: React.ComponentProps<"span">) => (
  <span 
    aria-hidden 
    className={cn(
      "flex h-9 w-9 items-center justify-center rounded-full text-amber-600/70 transition-colors hover:bg-amber-100/60 hover:text-amber-800 cursor-pointer", 
      className
    )} 
    {...props}
  >
    <MoreHorizontal className="h-4 w-4" />
    <span className="sr-only">More pages</span>
  </span>
);
PaginationEllipsis.displayName = "PaginationEllipsis";

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};