import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const badgeVariants = cva("inline-flex items-center gap-1.5 rounded-full text-xs font-semibold", {
  variants: {
    variant: {
      // The small uppercase pill that sits above every heading on corazonmio.love
      eyebrow:
        "border border-white bg-white/80 px-3.5 py-2 uppercase tracking-[0.18em] text-rose shadow-sm backdrop-blur",
      rose: "bg-blush px-3 py-1 text-rose",
      lilac: "bg-mist px-3 py-1 text-plum",
      ink: "bg-plum px-3 py-1 text-white",
      muted: "bg-plum/10 px-3 py-1 text-ink-soft",
    },
  },
  defaultVariants: { variant: "rose" },
});

function Badge({ className, variant, ...props }: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
