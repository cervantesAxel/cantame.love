import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import useMe from "@/hooks/queries/use-me";
import { MariachiFigure } from "./mariachi-figure";
import { MariachiLink } from "./mariachi-link";

/**
 * The end of the public page: whoever came to dress somebody else's mariachi may want one of their own. It is the only
 * way into the site from a link that was sent to a friend, so it never asks for anything before the click.
 */
function MakeYourOwn() {
  const { t } = useTranslation();
  const { data: user } = useMe();

  return (
    <section className="flex flex-col items-center gap-6 rounded-[28px] bg-plum p-6 text-center text-mist sm:flex-row sm:p-8 sm:text-left">
      <div aria-hidden className="w-28 shrink-0 sm:w-32">
        <MariachiFigure look={null} animate />
      </div>
      <div className="min-w-0">
        <h2 className="font-display text-2xl font-bold text-white">{t("mariachi.public.own.title")}</h2>
        <p className="mt-1.5 max-w-md text-[0.95rem]">{t("mariachi.public.own.text")}</p>
        <Button asChild variant="peach" className="mt-5 w-full sm:w-auto">
          <MariachiLink signedIn={Boolean(user)}>{user ? t("mariachi.public.own.ctaMine") : t("mariachi.public.own.cta")}</MariachiLink>
        </Button>
      </div>
    </section>
  );
}

export { MakeYourOwn };
