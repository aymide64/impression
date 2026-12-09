import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[9px] text-[14px] font-semibold transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-[#0e1116]/40 focus-visible:ring-offset-2",
  {
    variants: {
      variant: {
        default: "bg-[#0e1116] text-white hover:bg-[#1e232b]",
        accent: "bg-[#d8f36a] text-[#0e1116] hover:bg-[#cde95a]",
        outline:
          "border border-[#e4e2db] bg-white text-[#0e1116] hover:bg-[#efede7]",
        ghost: "hover:bg-[#efede7] text-[#0e1116]",
        link: "text-[#0e1116] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-[48px] px-4 py-[10px]",
        sm: "h-10 px-4 text-[14px]",
        lg: "h-[48px] px-5 py-[10px]",
        icon: "size-9",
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

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
