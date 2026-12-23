import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import useMe from "@/hooks/queries/use-me";

/** The plum band that invites the visitor to make their own serenade */
function CtaBand() {
  const { t } = useTranslation();
  const { data: user } = useMe();
  return (
    <section className="bg-plum">
      <div className="mx-auto flex max-w-[1304px] flex-wrap items-center justify-between gap-6 px-5 py-10 sm:px-8 md:py-12">
        <h2 className="text-[1.9rem] leading-tight font-extrabold text-white italic">{t("cta.title")}</h2>
        <Button asChild variant="peach" className="w-full sm:w-auto">
          <Link to={user ? "/dashboard" : "/login"}>{t("cta.button")}</Link>
        </Button>
      </div>
    </section>
  );
}

export { CtaBand };
