import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066ff] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-[#0a2540] text-white hover:bg-[#163859] shadow-sm",
        accent:
          "bg-gradient-to-b from-[#0066ff] to-[#0055d4] text-white hover:from-[#005ce6] hover:to-[#0047b3] shadow-sm shadow-[#0066ff]/25",
        destructive: "bg-rose-600 text-white hover:bg-rose-700 shadow-xs",
        outline:
          "border border-[#cbd5e1] bg-white text-[#0a2540] hover:bg-[#f6f9fc] hover:border-[#94a3b8]",
        secondary: "bg-[#f1f5f9] text-[#0a2540] hover:bg-[#e2e8f0]",
        ghost: "text-[#425466] hover:bg-[#f6f9fc] hover:text-[#0a2540]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8.5 px-3.5 text-xs",
        lg: "h-12 px-6 text-[15px]",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot.Root : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
