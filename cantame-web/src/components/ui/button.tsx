import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all duration-200 outline-none focus-visible:ring-4 focus-visible:ring-rose-400/40 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:size-[1.1em] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        ink: "bg-ink-800 text-white shadow-[0_14px_30px_-12px_rgb(39_31_53/0.6)] hover:-translate-y-0.5 hover:bg-ink-900",
        rose: "bg-rose-600 text-white shadow-[0_14px_30px_-12px_rgb(233_92_124/0.75)] hover:-translate-y-0.5 hover:bg-rose-700",
        soft: "bg-blush-100 text-rose-700 hover:bg-blush-200",
        outline: "border border-ink-800/10 bg-white text-ink-800 hover:bg-blush-100",
        ghost: "text-ink-500 hover:text-ink-900",
      },
      size: {
        sm: "h-10 px-4 text-sm",
        md: "h-12 px-6 text-[0.95rem]",
        lg: "h-14 px-7 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "ink", size: "md" },
  },
);

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Render the child element (a router Link, for example) with the button's look */
    asChild?: boolean;
  };

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { Button, buttonVariants };
