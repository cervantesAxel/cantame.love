import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MariachiLink } from "@/components/mariachi/mariachi-link";
import { MariachiStage } from "@/components/mariachi/mariachi-stage";
import useMe from "@/hooks/queries/use-me";
import type { Look } from "@/types/portrait";

/** Two examples, not anybody's data: one dressed by its owner, one by the people around */
const BUILT_BY_ME: Look = {
  headAccessory: "head_accessory.sombrero",
  shirt: "shirt.western",
  outerwear: "outerwear.charro-jacket",
  bottom: "bottom.charro-pants",
  shoes: "shoes.boots",
  bodyAccessory: "body_accessory.guitar",
  tone: "tone.medium",
};

const THOUGHT_BY_OTHERS: Look = {
  headAccessory: "head_accessory.sunglasses",
  shirt: "shirt.sparkle",
  outerwear: "outerwear.bomber",
  bottom: "bottom.joggers",
  shoes: "shoes.platform",
  bodyAccessory: "body_accessory.chain",
  tone: "tone.medium",
};

function MariachiAction() {
  const { t } = useTranslation();
  const { data: user } = useMe();
  return (
    <>
      <Button asChild variant="plum" className="w-full sm:w-auto">
        <MariachiLink signedIn={Boolean(user)}>{user ? t("landing.mariachi.ctaDashboard") : t("landing.mariachi.cta")}</MariachiLink>
      </Button>
      <p className="text-sm text-ink-soft">{t("landing.mariachi.note")}</p>
    </>
  );
}

/**
 * The second thing the site does, and the one that is not tied to a date: the season is the serenade of February,
 * this is open all year. It sits below the season on purpose, and says so.
 */
function MariachiBand() {
  const { t } = useTranslation();

  return (
    <section id="mariachi" className="scroll-mt-6 bg-mist">
      <div className="mx-auto max-w-[1304px] px-5 py-16 sm:px-8 md:py-20 lg:grid lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-14">
        <div>
          <Badge variant="eyebrow">{t("landing.mariachi.eyebrow")}</Badge>
          <h2 className="mt-5 text-[2.2rem] leading-tight font-extrabold text-ink sm:text-[3.2rem]">
            {t("landing.mariachi.titleLead")} <em className="text-rose">{t("landing.mariachi.titleAccent")}</em>
          </h2>
          <p className="mt-4 max-w-md text-ink-soft">{t("landing.mariachi.text")}</p>

          <div className="mt-8 hidden flex-wrap items-center gap-x-6 gap-y-3 lg:flex">
            <MariachiAction />
          </div>
        </div>

        <div aria-hidden className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-0">
          <MariachiStage
            title={t("landing.mariachi.mine")}
            hint={t("landing.mariachi.mineHint")}
            look={BUILT_BY_ME}
            figureLabel={t("landing.mariachi.mine")}
          />
          <MariachiStage
            title={t("landing.mariachi.others")}
            hint={t("landing.mariachi.othersHint")}
            look={THOUGHT_BY_OTHERS}
            figureLabel={t("landing.mariachi.others")}
          />
        </div>

        {/* Under the figures on a phone, under the text beside them on a wide screen */}
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 lg:hidden">
          <MariachiAction />
        </div>
      </div>
    </section>
  );
}

export { MariachiBand };
