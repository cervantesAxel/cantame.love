import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return <div aria-hidden className={cn("animate-pulse rounded-2xl bg-plum/10", className)} {...props} />;
}

export { Skeleton };
