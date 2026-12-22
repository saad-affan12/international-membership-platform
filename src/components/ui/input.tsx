import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(
      "flex h-10 w-full rounded-lg border border-[#d2dae4] bg-white px-3.5 py-2 text-sm text-[#0a2540] transition-colors placeholder:text-[#8792a2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066ff]/20 focus-visible:border-[#0066ff] disabled:cursor-not-allowed disabled:bg-[#f6f9fc]",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <div className="relative">
    <select
      ref={ref}
      className={cn(
        "h-10 w-full appearance-none rounded-lg border border-[#d2dae4] bg-white pl-3.5 pr-9 py-2 text-sm text-[#0a2540] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066ff]/20 focus-visible:border-[#0066ff] disabled:cursor-not-allowed disabled:bg-[#f6f9fc]",
        className
      )}
      {...props}
    >
      {children}
    </select>
    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#697386]" />
  </div>
));
Select.displayName = "Select";

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn("text-xs font-semibold text-[#425466]", className)}
    {...props}
  />
));
Label.displayName = "Label";

