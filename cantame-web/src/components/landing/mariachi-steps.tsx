import { useTranslation } from "react-i18next";
import { MariachiFigure } from "@/components/mariachi/mariachi-figure";
import { CoverArt } from "@/components/vinyl/cover-art";
import useMe from "@/hooks/queries/use-me";
import { BUILT_BY_ME, THOUGHT_BY_OTHERS } from "./example-looks";

/** The three panels are examples of the screens: nothing in them is real data */
const SAMPLE_SONGS = [
  { key: "songA", seed: "i-wanna-be-yours" },
  { key: "songB", seed: "el-ansioso" },
  { key: "songC", seed: "la-venia-bendita" },
] as const;

function PanelPick() {
  const { t } = useTranslation();
  return (
    <div aria-hidden className="flex h-56 flex-col justify-center gap-2 rounded-[28px] bg-blush p-5 sm:p-6">
      {SAMPLE_SONGS.map(({ key, seed }) => (
        <div key={key} className="flex items-center gap-3 rounded-xl bg-white p-1.5 pr-3">
          <CoverArt seed={seed} className="size-9 shrink-0 rounded-lg" />
          <div className="min-w-0">
            <p className="truncate text-[0.8rem] font-bold text-ink">{t(`landing.mariachiSteps.sample.${key}.title`)}</p>
            <p className="truncate text-[0.7rem] text-ink-soft">{t(`landing.mariachiSteps.sample.${key}.artist`)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function PanelShare() {
  const { t } = useTranslation();
  const { data: user } = useMe();
  const name = user?.displayName.trim().split(/\s+/)[0] ?? t("landing.steps.sample.yourName");
  const slug = name.toLowerCase().replace(/\s+/g, "-");
  return (
    <div aria-hidden className="flex h-56 flex-col justify-center gap-2.5 rounded-[28px] bg-peach-soft p-5 sm:p-6">
      <p className="font-display text-[0.95rem] font-extrabold text-plum">{t("landing.mariachiSteps.share.heading", { name })}</p>
      <p className="truncate rounded-lg bg-white px-3 py-2 text-[0.7rem] text-ink-soft">{t("landing.mariachiSteps.share.url", { slug })}</p>
      <span className="w-fit rounded-full bg-plum px-4 py-1.5 text-[0.72rem] font-bold text-white">{t("landing.steps.sample.copy")}</span>
    </div>
  );
}

function PanelCompare() {
  return (
    <div aria-hidden className="flex h-56 items-center justify-center gap-6 rounded-[28px] bg-mist p-4 sm:gap-10">
      <MariachiFigure look={BUILT_BY_ME} className="h-[84%] w-auto" />
      <MariachiFigure look={THOUGHT_BY_OTHERS} className="h-[84%] w-auto" />
    </div>
  );
}

const STEPS = [
  { key: "pick", Panel: PanelPick },
  { key: "share", Panel: PanelShare },
  { key: "compare", Panel: PanelCompare },
] as const;

/** How the mariachi works, as the panels of the screens: on a phone they stack, from 768px they sit side by side */
function MariachiSteps() {
  const { t } = useTranslation();
  return (
    <section id="mariachi" className="mx-auto max-w-[1304px] scroll-mt-6 px-5 py-16 sm:px-8 md:py-20">
      <h2 className="text-[2.2rem] leading-tight font-extrabold text-ink sm:text-[3.2rem]">
        {t("landing.mariachiSteps.titleLead")} <em className="text-rose">{t("landing.mariachiSteps.titleAccent")}</em>
      </h2>
      <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-5">
        {STEPS.map(({ key, Panel }) => (
          <li key={key}>
            <Panel />
            <h3 className="mt-5 font-sans text-[1.06rem] font-bold text-ink md:text-[1.02rem]">{t(`landing.mariachiSteps.${key}.title`)}</h3>
            <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-soft md:text-[0.92rem]">{t(`landing.mariachiSteps.${key}.text`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export { MariachiSteps };
