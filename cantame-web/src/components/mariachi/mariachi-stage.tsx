import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/types/portrait";
import { MariachiFigure } from "./mariachi-figure";

type MariachiStageProps = {
  title: string;
  hint?: string;
  /** null draws the generic figure */
  look: Look | null;
  figureLabel: string;
  /** Something under the title: how many songs it has, or why it cannot be seen */
  footer?: ReactNode;
  /** A figure that stands in for one that cannot be shown: dimmer, and it keeps hopping */
  stand?: boolean;
  className?: string;
};

/** One mariachi on its card: the figure, what it is, and a line about it */
function MariachiStage({ title, hint, look, figureLabel, footer, stand = false, className }: MariachiStageProps) {
  return (
    <section className={cn("flex flex-col items-center rounded-[28px] bg-white p-4 text-center shadow-soft sm:p-6", className)}>
      <div className="w-full max-w-[200px] sm:max-w-[290px]">
        <MariachiFigure
          look={look}
          label={figureLabel}
          animate={stand}
          className={stand ? "opacity-70 saturate-[0.6]" : undefined}
        />
      </div>
      <h2 className="mt-3 font-display text-[1.15rem] leading-tight font-bold text-ink sm:mt-4 sm:text-xl">{title}</h2>
      {hint && <p className="mt-1 text-[0.82rem] text-ink-soft sm:text-sm">{hint}</p>}
      {footer && <div className="mt-3 w-full text-sm text-ink-soft">{footer}</div>}
    </section>
  );
}

export { MariachiStage };
