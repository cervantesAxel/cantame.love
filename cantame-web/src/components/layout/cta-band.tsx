import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { MariachiLink } from "@/components/mariachi/mariachi-link";
import { Button } from "@/components/ui/button";
import useMe from "@/hooks/queries/use-me";
import useSeasonPhase from "@/hooks/use-season-phase";

/**
 * The plum band that invites the visitor to make something of their own. While dedications are open the invitation
 * is to make a serenade; the rest of the year that door is closed, so it is the mariachi, which never is. Nothing is
 * drawn until the season is known, or the band would change its words right after it appeared.
 */
function CtaBand() {
  const { t } = useTranslation();
  const { data: user } = useMe();
  const { season, phase } = useSeasonPhase();
  if (season === undefined) return null;
  const serenade = phase === "receiving";

  return (
    <section className="bg-plum">
      <div className="mx-auto flex max-w-[1304px] flex-wrap items-center justify-between gap-6 px-5 py-10 sm:px-8 md:py-12">
        {serenade ? (
          <h2 className="text-[1.9rem] leading-tight font-extrabold text-white italic">{t("cta.title")}</h2>
        ) : (
          <h2 className="text-[1.9rem] leading-tight font-extrabold text-white">
            {t("cta.mariachi.lead")} <em className="text-peach">{t("cta.mariachi.accent")}</em>
          </h2>
        )}
        <Button asChild variant="peach" className="w-full sm:w-auto">
          {serenade ? (
            <Link to={user ? "/dashboard" : "/login"}>{t("cta.button")}</Link>
          ) : (
            <MariachiLink signedIn={Boolean(user)}>{t("cta.mariachi.button")}</MariachiLink>
          )}
        </Button>
      </div>
    </section>
  );
}

export { CtaBand };
