import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { AROUND_BADGE, FloatingHearts } from "@/components/layout/floating-hearts";
import { Badge } from "@/components/ui/badge";
import { MariachiLink } from "@/components/mariachi/mariachi-link";
import { Button } from "@/components/ui/button";
import { HorizonDisc } from "@/components/vinyl/horizon-disc";
import useCurrentSeason from "@/hooks/queries/use-current-season";
import useMe from "@/hooks/queries/use-me";
import useNow from "@/hooks/use-now";
import { seasonPhase } from "@/lib/season";

function Hero() {
  const { t } = useTranslation();
  const { data: user } = useMe();
  const { data: season } = useCurrentSeason();
  const now = useNow(30_000);
  // A serenade can only be created while the season is receiving: the rest of the year the big button is the
  // mariachi, which is always open. Until the season is known the safe answer is the mariachi.
  const creatingSerenades = season ? seasonPhase(season, now) === "receiving" : false;

  return (
    // Above the plum band that follows: the disc hangs over its edge, like a sun on the horizon
    <section className="relative z-20 bg-paper">
      <div className="relative mx-auto max-w-[1304px] px-5 sm:px-8 lg:min-h-[560px]">
        <div className="animate-rise pt-12 pb-0 lg:max-w-[600px] lg:pt-[4.5rem] lg:pb-24">
          <span className="relative mb-5 inline-block">
            <FloatingHearts spots={AROUND_BADGE} />
            <Badge variant="eyebrow" className="relative z-10">
              {t("landing.season")}
            </Badge>
          </span>
          <h1 className="text-[2.7rem] leading-[1.04] font-extrabold text-ink sm:text-6xl lg:text-[4.7rem]">
            {t("landing.titleLead")} <em className="text-rose">{t("landing.titleAccent")}</em>
          </h1>
          <p className="mt-6 max-w-md text-ink-soft">{t("landing.subtitle")}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Button asChild className="w-full sm:w-auto">
              {creatingSerenades ? (
                <Link to={user ? "/dashboard" : "/login"}>{user ? t("landing.ctaDashboard") : t("landing.ctaStart")}</Link>
              ) : (
                <MariachiLink signedIn={Boolean(user)}>{user ? t("landing.mariachi.ctaDashboard") : t("landing.mariachi.cta")}</MariachiLink>
              )}
            </Button>
            {/* The phone design has only the main button */}
            <Button asChild variant="link" size="text" className="px-0 max-sm:hidden">
              <a href="#como-funciona">{t("landing.ctaHow")}</a>
            </Button>
          </div>
          {/* The other thing the site does, said quietly. Out of season there is nothing to start for a serenade, but whoever
              has one still wants to get back to it (the history lives there) */}
          {(creatingSerenades || user) && (
            <div className="mt-4">
              <Button asChild variant="link" size="text" className="px-0 text-ink-soft">
                {creatingSerenades ? <a href="#mariachi">{t("landing.ctaMariachi")}</a> : <Link to="/dashboard">{t("landing.ctaDashboard")}</Link>}
              </Button>
            </div>
          )}
        </div>

        {/* On a phone it follows the text; on a wide screen it sits on the right, hanging off the hero */}
        <div className="relative flex justify-center lg:absolute lg:right-[-3.5rem] lg:bottom-0 lg:block lg:w-[min(780px,56vw)]">
          <HorizonDisc className="block w-[125%] max-w-none shrink-0 translate-y-[23.7%] lg:w-full" />
          <div className="absolute top-2 left-0 hidden -rotate-6 rounded-2xl bg-white px-4 py-3 shadow-card sm:left-6 sm:block lg:top-auto lg:bottom-7 lg:left-[6%]">
            <p className="font-display text-[0.95rem] font-bold italic text-plum">{t("landing.chip.title")}</p>
            <p className="text-[0.75rem] text-ink-soft">{t("landing.chip.text")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export { Hero };
