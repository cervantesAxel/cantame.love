import { useTranslation } from "react-i18next";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/time";
import type { Season } from "@/types/season";

type Step = "today" | "closes" | "opens";

/**
 * Where the serenade is: today, the day dedications stop, the day everything opens.
 * A column of dots on a phone, three columns joined by a line from 768px.
 */
function Timeline({ season, phase }: { season: Season; phase: "receiving" | "preparing" }) {
  const { t } = useTranslation();
  const steps: { key: Step; title: string; text: string; state: "now" | "done" | "next" }[] = [
    { key: "today", title: t("timeline.today"), text: t("timeline.receiving"), state: phase === "receiving" ? "now" : "done" },
    { key: "closes", title: formatDate(season.receivingEndsAt), text: t("timeline.closes"), state: phase === "receiving" ? "next" : "done" },
    { key: "opens", title: formatDate(season.opensAt), text: t("timeline.opens"), state: phase === "preparing" ? "now" : "next" },
  ];

  return (
    <ol className="relative flex flex-col gap-6 md:grid md:grid-cols-3 md:gap-0">
      <span aria-hidden className="absolute top-[7px] right-2 left-2 hidden h-px bg-mist/40 md:block" />
      {steps.map(({ key, title, text, state }, i) => (
        <li
          key={key}
          aria-current={state === "now" ? "step" : undefined}
          className={cn(
            "relative flex items-start gap-4 md:flex-col md:gap-0",
            i === 0 ? "md:items-start" : i === 1 ? "md:items-center md:text-center" : "md:items-end md:text-right",
            // The vertical line that joins this dot with the next one
            i < steps.length - 1 && "max-md:after:absolute max-md:after:top-4 max-md:after:-bottom-6 max-md:after:left-[7px] max-md:after:w-px max-md:after:bg-mist/40",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "relative z-10 size-4 shrink-0 rounded-full border-2",
              state === "next" ? "border-mist/60 bg-plum" : "border-peach bg-peach",
              state === "now" && "ring-4 ring-peach/25",
            )}
          />
          <div className="-mt-0.5 md:mt-0">
            <p className="text-[1rem] font-bold text-white md:mt-3 md:text-[0.95rem]">{title}</p>
            <p className={cn("text-[0.85rem] md:text-[0.8rem]", state === "now" ? "text-peach" : "text-mist")}>{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export { Timeline };
