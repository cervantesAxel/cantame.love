import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * The big white card both "Tus mariachis" and "Tu serenata" open with: a lilac stage with the drawing on one side and,
 * on the other, the state of the thing, how far along it is and what to do next. Having one container is what makes the
 * two pages look like the same product.
 *
 * grid-cols-1 is minmax(0, 1fr): without it a link, which cannot be broken, widens the column on a phone.
 */
function StatusCard({ stage, children, className }: { stage: ReactNode; children: ReactNode; className?: string }) {
  return (
    <article className={cn("grid grid-cols-1 gap-6 rounded-[32px] bg-white p-4 shadow-soft sm:p-6 lg:grid-cols-[1.15fr_1fr] lg:gap-8", className)}>
      <div className="rounded-[24px] bg-mist/70 px-3 pt-8 pb-5 sm:px-6">{stage}</div>
      <div className="flex min-w-0 flex-col justify-center pb-1 sm:px-2">{children}</div>
    </article>
  );
}

export { StatusCard };
