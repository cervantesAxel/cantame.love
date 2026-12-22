import { CalendarHeart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Skeleton } from "@/components/ui/skeleton";
import useCurrentSeason from "@/hooks/queries/use-current-season";
import useNow from "@/hooks/use-now";
import { nextPhaseChange, seasonPhase } from "@/lib/season";
import { formatCountdown, formatDate } from "@/lib/time";

/** Where the current season is, with the countdown to its next change */
function SeasonPanel() {
  const { t } = useTranslation();
  const { data: season, isPending } = useCurrentSeason();
  const now = useNow();

  if (isPending) return <Skeleton className="mx-auto h-40 max-w-6xl" />;

  const phase = season ? seasonPhase(season, now) : null;
  const target = season ? nextPhaseChange(season, now) : null;

  return (
    <section className="mx-auto max-w-6xl px-5 sm:px-8">
      <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-ink-800 p-8 text-white shadow-soft sm:flex-row sm:items-center sm:p-10">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-rose-300">
            <CalendarHeart className="size-5" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              {phase ? t(`season.${phase}.title`) : t("season.none.title")}
            </h2>
            <p className="mt-1 max-w-md text-white/70">
              {season && phase ? t(`season.${phase}.text`, { date: formatDate(season.opensAt) }) : t("season.none.text")}
            </p>
          </div>
        </div>

        {season && phase && target && (
          <div className="rounded-2xl bg-white/10 px-6 py-4 text-left sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose-300">{t(`season.${phase}.countdown`)}</p>
            <p aria-live="off" className="mt-1 font-display text-3xl font-bold tabular-nums">
              {formatCountdown(Date.parse(target) - now)}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export { SeasonPanel };
