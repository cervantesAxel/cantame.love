import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-semibold transition duration-200 outline-none focus-visible:ring-4 focus-visible:ring-rose/40 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:size-[1.1em] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        /* The main button: pill, rose */
        rose: "rounded-full bg-rose text-white shadow-[0_12px_28px_-14px_rgb(194_50_90/0.8)] hover:-translate-y-0.5 hover:bg-[#a82a4d]",
        /* The same button on a plum background */
        peach: "rounded-full bg-peach text-plum hover:-translate-y-0.5 hover:bg-peach-soft",
        plum: "rounded-full bg-plum text-white hover:-translate-y-0.5 hover:bg-vinyl",
        outline: "rounded-full border border-plum/20 bg-white text-plum hover:bg-blush",
        soft: "rounded-full bg-blush text-rose hover:bg-peach-soft",
        /* A text link that looks like the underlined links of the design */
        link: "rounded-sm font-bold text-ink underline underline-offset-4 decoration-2 hover:text-rose",
        "link-light": "rounded-sm font-bold text-white underline underline-offset-4 decoration-2 hover:text-peach",
        ghost: "rounded-full text-ink-soft hover:text-ink",
      },
      size: {
        /* 44px: the smallest touch target */
        sm: "h-11 px-5 text-[0.95rem]",
        /* 56px: the pill of the design */
        md: "h-14 px-7 text-base",
        lg: "h-14 px-8 text-base",
        icon: "size-11",
        text: "min-h-11 px-1 text-[0.95rem]",
      },
    },
    defaultVariants: { variant: "rose", size: "md" },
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
