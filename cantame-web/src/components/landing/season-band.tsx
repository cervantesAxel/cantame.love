import { Link } from "@tanstack/react-router";
import { Play } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";
import { AROUND_COUNTDOWN, AROUND_TITLE, FloatingHearts } from "@/components/layout/floating-hearts";
import { Button } from "@/components/ui/button";
import useCurrentSeason from "@/hooks/queries/use-current-season";
import useMe from "@/hooks/queries/use-me";
import useMySerenade from "@/hooks/queries/use-my-serenade";
import useNow from "@/hooks/use-now";
import { nextPhaseChange, seasonPhase } from "@/lib/season";
import { formatCountdown, formatDate } from "@/lib/time";
import type { Season, SeasonPhase } from "@/types/season";

/** Where the season is, said in the plum band under the hero, with the countdown to the next change */
function SeasonBand() {
  const { t } = useTranslation();
  const { data: user } = useMe();
  const { data: season } = useCurrentSeason();
  const { data: serenade } = useMySerenade({ enabled: Boolean(user) });
  const now = useNow();

  const phase: SeasonPhase | null = season ? seasonPhase(season, now) : null;
  const target = season ? nextPhaseChange(season, now) : null;
  const sealed = serenade?.dedicationCount ?? 0;

  return (
    <section aria-live="off" className="relative z-10 overflow-x-clip bg-plum text-mist">
      <div className="mx-auto flex max-w-[1304px] flex-col gap-6 px-5 pt-24 pb-14 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div className="relative max-w-xl">
          <FloatingHearts spots={AROUND_TITLE} />
          <h2 className="relative z-10 text-[1.8rem] leading-tight font-extrabold text-white sm:text-[2.2rem]">{title(phase, t)}</h2>
          <p className="relative z-10 mt-2 max-w-[30rem] text-base">{description({ phase, season, sealed, t })}</p>
        </div>

        {phase === "opened" && (
          // Out of the countdown there is one thing to do: go and listen. Without a session the login remembers it.
          <Button asChild variant="peach" className="relative z-10 w-full shrink-0 md:w-auto">
            {user ? (
              <Link to="/dashboard">
                <Play aria-hidden className="fill-current" />
                {t("band.opened.cta")}
              </Link>
            ) : (
              <Link to="/login" search={{ redirect: "/dashboard" }}>
                <Play aria-hidden className="fill-current" />
                {t("band.opened.cta")}
              </Link>
            )}
          </Button>
        )}
        {season && phase && target && (
          <div className="relative shrink-0 md:text-right">
            <FloatingHearts spots={AROUND_COUNTDOWN} />
            <p className="relative z-10 text-[0.85rem] font-medium text-peach">{t(`band.${phase}.countdown`)}</p>
            <p className="relative z-10 font-display text-[3.9rem] leading-none font-extrabold text-white tabular-nums max-[360px]:text-[3.2rem] sm:text-[3.5rem]">
              {formatCountdown(Date.parse(target) - now)}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

function title(phase: SeasonPhase | null, t: ReturnType<typeof useTranslation>["t"]) {
  return phase ? t(`band.${phase}.title`) : t("band.none.title");
}

function description({
  phase,
  season,
  sealed,
  t,
}: {
  phase: SeasonPhase | null;
  season: Season | null | undefined;
  sealed: number;
  t: ReturnType<typeof useTranslation>["t"];
}) {
  if (!season || !phase) return t("band.none.text");
  const date = formatDate(season.opensAt);

  if (phase === "receiving") {
    // Without a session, or with an empty box, the invitation is the same
    if (sealed === 0) return t("band.receiving.noDiscs", { date });
    return (
      <Trans
        i18nKey="band.receiving.withDiscs"
        count={sealed}
        values={{ date }}
        components={{ strong: <strong className="font-bold text-white" /> }}
      />
    );
  }
  return t(`band.${phase}.text`, { date });
}

export { SeasonBand };
