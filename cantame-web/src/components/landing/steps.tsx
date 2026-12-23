import { useTranslation } from "react-i18next";
import { CoverArt } from "@/components/vinyl/cover-art";
import { Vinyl } from "@/components/vinyl/vinyl";
import { Waveform } from "@/components/vinyl/waveform";
import useMe from "@/hooks/queries/use-me";
import useMySerenade from "@/hooks/queries/use-my-serenade";

/** The three illustrated panels are examples of the screens: nothing in them is real data */
function StepPanelCreate() {
  const { t } = useTranslation();
  const { data: user } = useMe();
  const { data: serenade } = useMySerenade({ enabled: Boolean(user) });
  const name = user?.displayName.split(" ")[0] ?? t("landing.steps.sample.yourName");
  const slug = serenade?.slug ?? name.toLowerCase().replace(/\s+/g, "-");

  return (
    <div aria-hidden className="flex h-56 flex-col justify-center gap-2.5 rounded-[28px] bg-blush p-6">
      <p className="font-display text-[0.95rem] font-extrabold text-plum">{t("landing.steps.sample.heading", { name })}</p>
      <p className="truncate rounded-lg bg-white px-3 py-2 text-[0.7rem] text-ink-soft">
        corazonmio.love/serenata/{slug}
      </p>
      <span className="w-fit rounded-full bg-plum px-4 py-1.5 text-[0.72rem] font-bold text-white">{t("landing.steps.sample.copy")}</span>
    </div>
  );
}

function StepPanelDedicate() {
  const { t } = useTranslation();
  return (
    <div aria-hidden className="flex h-56 flex-col justify-center gap-2.5 rounded-[28px] bg-peach-soft p-6">
      <p className="text-[0.72rem] font-semibold text-ink-soft">{t("landing.steps.sample.pick")}</p>
      <div className="relative rounded-lg border-2 border-plum/70 bg-white/50 px-3 py-1.5">
        <Waveform seed="elige-el-fragmento" bars={42} progress={0.5} playedClassName="bg-plum" restClassName="bg-plum/30" className="h-7" />
      </div>
      <p className="truncate rounded-lg bg-white px-3 py-2 text-[0.72rem] text-ink-soft">{t("landing.steps.sample.sampleMessage")}</p>
    </div>
  );
}

function StepPanelOpen() {
  return (
    <div aria-hidden className="relative flex h-56 items-center justify-center overflow-hidden rounded-[28px] bg-mist">
      <Vinyl className="absolute left-[44%] w-[10rem]" />
      <CoverArt seed="heart-open" className="relative z-10 -ml-20 w-[10rem] -rotate-6 rounded-xl shadow-card" />
    </div>
  );
}

const STEPS = [
  { key: "create", Panel: StepPanelCreate },
  { key: "dedicate", Panel: StepPanelDedicate },
  { key: "open", Panel: StepPanelOpen },
] as const;

function Steps() {
  const { t } = useTranslation();
  return (
    <section id="como-funciona" className="mx-auto max-w-[1304px] scroll-mt-6 px-5 py-20 sm:px-8">
      <h2 className="text-[2.2rem] leading-tight font-extrabold text-ink sm:text-[3.2rem]">
        {t("landing.steps.titleLead")} <em className="text-rose">{t("landing.steps.titleAccent")}</em>
      </h2>
      <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-5">
        {STEPS.map(({ key, Panel }) => (
          <li key={key}>
            <Panel />
            <h3 className="mt-5 font-sans text-[1.02rem] font-bold text-ink">{t(`landing.steps.${key}.title`)}</h3>
            <p className="mt-1.5 text-[0.92rem] leading-relaxed text-ink-soft">{t(`landing.steps.${key}.text`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export { Steps };
