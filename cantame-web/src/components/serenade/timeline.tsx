import { useTranslation } from "react-i18next";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/time";
import type { Season } from "@/types/season";

type Step = "today" | "closes" | "opens";

/** Where the serenade is: today, the day dedications stop, the day everything opens */
function Timeline({ season, phase }: { season: Season; phase: "receiving" | "preparing" }) {
  const { t } = useTranslation();
  const steps: { key: Step; title: string; text: string; state: "now" | "done" | "next" }[] = [
    { key: "today", title: t("timeline.today"), text: t("timeline.receiving"), state: phase === "receiving" ? "now" : "done" },
    { key: "closes", title: formatDate(season.receivingEndsAt), text: t("timeline.closes"), state: phase === "receiving" ? "next" : "done" },
    { key: "opens", title: formatDate(season.opensAt), text: t("timeline.opens"), state: phase === "preparing" ? "now" : "next" },
  ];

  return (
    <ol className="relative grid grid-cols-3">
      <span aria-hidden className="absolute top-[7px] right-2 left-2 h-px bg-mist/40" />
      {steps.map(({ key, title, text, state }, i) => (
        <li
          key={key}
          aria-current={state === "now" ? "step" : undefined}
          className={cn("relative flex flex-col", i === 0 ? "items-start" : i === 1 ? "items-center text-center" : "items-end text-right")}
        >
          <span
            aria-hidden
            className={cn(
              "relative z-10 size-4 rounded-full border-2",
              state === "next" ? "border-mist/60 bg-plum" : "border-peach bg-peach",
              state === "now" && "ring-4 ring-peach/25",
            )}
          />
          <p className="mt-3 text-[0.95rem] font-bold text-white">{title}</p>
          <p className={cn("text-[0.8rem]", state === "now" ? "text-peach" : "text-mist")}>{text}</p>
        </li>
      ))}
    </ol>
  );
}

export { Timeline };
