import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Standard width and padding of a page body */
function PageShell({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1304px] px-5 py-12 sm:px-8 sm:py-16", className)}>{children}</div>;
}

export { PageShell };
