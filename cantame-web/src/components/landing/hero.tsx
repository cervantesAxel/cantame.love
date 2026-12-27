import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { AROUND_BADGE, FloatingHearts } from "@/components/layout/floating-hearts";
import { MariachiFigure } from "@/components/mariachi/mariachi-figure";
import { MariachiLink } from "@/components/mariachi/mariachi-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HorizonDisc } from "@/components/vinyl/horizon-disc";
import useMe from "@/hooks/queries/use-me";
import { BUILT_BY_ME, THOUGHT_BY_OTHERS } from "./example-looks";

/**
 * serenade: the season is receiving, so the headline and the big button are the serenade's.
 * mariachi: the rest of the year, and the mariachi (always open) is what the page sells. Headline, picture and
 * button always talk about the same product.
 */
type HeroVariant = "serenade" | "mariachi";

/** Over the horizon: the two figures of the mariachi on the disc, each one named. They move with the disc. */
function MariachiHorizon() {
  const { t } = useTranslation();
  return (
    // On a phone the drawing is wider than the screen: its margins are empty, the disc itself fills the width
    <div className="relative -mx-[11%] mt-14 w-[122%] max-w-none sm:mx-auto sm:w-[460px] lg:absolute lg:right-[-3.5rem] lg:bottom-0 lg:mt-0 lg:w-[min(780px,56vw)] lg:max-w-none">
      <div className="relative translate-y-[23.7%]">
        <HorizonDisc className="block w-full" />
        {/* The drawing is wider than the screen on a phone: the labels are centred on the screen, which is 82% of it */}
        <div className="absolute bottom-full left-1/2 mb-3 flex w-[82%] -translate-x-1/2 justify-center gap-2 sm:w-full sm:gap-3 lg:top-[-5%] lg:bottom-auto lg:mb-0">
          {[t("landing.mariachi.mine"), t("landing.mariachi.others")].map((label) => (
            <p
              key={label}
              className="rounded-2xl bg-white px-3.5 py-2 font-display text-[0.9rem] font-bold whitespace-nowrap text-plum italic shadow-card max-[360px]:px-2.5 max-[360px]:py-1.5 max-[360px]:text-[0.78rem] sm:px-5 sm:py-2.5 sm:text-[1.05rem]"
            >
              {label}
            </p>
          ))}
        </div>
        {/* The base of each figure sits right on the horizon */}
        <div aria-hidden className="absolute top-[30%] left-[35%] w-[27%] -translate-x-1/2">
          <MariachiFigure look={BUILT_BY_ME} animate />
        </div>
        <div aria-hidden className="absolute top-[30%] left-[65%] w-[27%] -translate-x-1/2">
          <MariachiFigure look={THOUGHT_BY_OTHERS} animate />
        </div>
      </div>
    </div>
  );
}

function SerenadeDisc() {
  const { t } = useTranslation();
  return (
    <div className="relative flex justify-center lg:absolute lg:right-[-3.5rem] lg:bottom-0 lg:block lg:w-[min(780px,56vw)]">
      <HorizonDisc className="block w-[125%] max-w-none shrink-0 translate-y-[23.7%] lg:w-full" />
      <div className="absolute top-2 left-0 hidden -rotate-6 rounded-2xl bg-white px-4 py-3 shadow-card sm:left-6 sm:block lg:top-auto lg:bottom-7 lg:left-[6%]">
        <p className="font-display text-[0.95rem] font-bold italic text-plum">{t("landing.chip.title")}</p>
        <p className="text-[0.75rem] text-ink-soft">{t("landing.chip.text")}</p>
      </div>
    </div>
  );
}

function Hero({ variant }: { variant: HeroVariant }) {
  const { t } = useTranslation();
  const { data: user } = useMe();
  const mariachi = variant === "mariachi";

  return (
    // Above the plum band that follows: the disc hangs over its edge, like a sun on the horizon
    <section className="relative z-20 bg-paper">
      <div className="relative mx-auto max-w-[1304px] px-5 sm:px-8 lg:min-h-[560px]">
        <div className="animate-rise pt-12 pb-0 lg:max-w-[600px] lg:pt-[4.5rem] lg:pb-24">
          {mariachi ? (
            <Badge variant="eyebrow" className="mb-5">
              {t("landing.mariachiHero.eyebrow")}
            </Badge>
          ) : (
            <span className="relative mb-5 inline-block">
              <FloatingHearts spots={AROUND_BADGE} />
              <Badge variant="eyebrow" className="relative z-10">
                {t("landing.season")}
              </Badge>
            </span>
          )}
          <h1 className="text-[2.7rem] leading-[1.04] font-extrabold text-ink sm:text-6xl lg:text-[4.7rem]">
            {/* In the mariachi's the first line is the whole sentence: the accent starts the second */}
            {mariachi ? <span className="block">{t("landing.mariachiHero.titleLead")}</span> : <>{t("landing.titleLead")} </>}
            {/* A space between the lines, for whoever reads the heading aloud */}
            {mariachi && " "}
            <em className="text-rose">{mariachi ? t("landing.mariachiHero.titleAccent") : t("landing.titleAccent")}</em>
          </h1>
          <p className="mt-6 max-w-md text-ink-soft">{mariachi ? t("landing.mariachiHero.text") : t("landing.subtitle")}</p>

          {mariachi ? (
            <div className="mt-8 flex flex-col items-center gap-x-6 gap-y-1 sm:flex-row">
              <Button asChild className="w-full sm:w-auto">
                <MariachiLink signedIn={Boolean(user)}>{user ? t("landing.mariachi.ctaDashboard") : t("landing.mariachi.cta")}</MariachiLink>
              </Button>
              {/* Whoever has an account goes back to their serenade (the history lives there); a visitor learns how it works */}
              <Button asChild variant="link" size="text" className="px-0">
                {user ? <Link to="/dashboard">{t("landing.ctaDashboard")}</Link> : <a href="#mariachi">{t("landing.ctaHow")}</a>}
              </Button>
            </div>
          ) : (
            <>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
                <Button asChild className="w-full sm:w-auto">
                  <Link to={user ? "/dashboard" : "/login"}>{user ? t("landing.ctaDashboard") : t("landing.ctaStart")}</Link>
                </Button>
                {/* The phone design has only the main button */}
                <Button asChild variant="link" size="text" className="px-0 max-sm:hidden">
                  <a href="#serenata">{t("landing.ctaHow")}</a>
                </Button>
              </div>
              {/* The other thing the site does, said quietly: the headline and the main button are the season's */}
              <div className="mt-4">
                <Button asChild variant="link" size="text" className="px-0 text-ink-soft">
                  <a href="#mariachi">{t("landing.ctaMariachi")}</a>
                </Button>
              </div>
            </>
          )}
        </div>
        {/* On a phone it follows the text; on a wide screen it sits on the right, hanging off the hero */}
        {mariachi ? <MariachiHorizon /> : <SerenadeDisc />}
      </div>
    </section>
  );
}

export { Hero };
export type { HeroVariant };
