import { Heart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { CoverArt } from "@/components/vinyl/cover-art";
import { Vinyl } from "@/components/vinyl/vinyl";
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
      <p className="truncate rounded-lg bg-white px-3 py-2 text-[0.7rem] text-ink-soft">{t("landing.steps.sample.url", { slug })}</p>
      <span className="w-fit rounded-full bg-plum px-4 py-1.5 text-[0.72rem] font-bold text-white">{t("landing.steps.sample.copy")}</span>
    </div>
  );
}

function StepPanelDedicate() {
  const { t } = useTranslation();
  return (
    <div aria-hidden className="flex h-56 flex-col justify-center gap-2.5 rounded-[28px] bg-peach-soft p-6">
      {/* The form lets you pick the song and write the message: there is nothing to choose in the preview */}
      <div className="flex items-center gap-3 rounded-xl bg-white p-1.5 pr-3">
        <CoverArt seed="i-wanna-be-yours" className="size-9 shrink-0 rounded-lg" />
        <div className="min-w-0">
          <p className="truncate text-[0.8rem] font-bold text-ink">{t("landing.steps.sample.song.title")}</p>
          <p className="truncate text-[0.7rem] text-ink-soft">{t("landing.steps.sample.song.artist")}</p>
        </div>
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

/** The same three screens, as the small square beside each step on a phone */
function StepTileCreate() {
  return (
    <div aria-hidden className="flex size-16 shrink-0 flex-col items-center justify-center gap-1.5 rounded-2xl bg-blush md:hidden">
      <span className="h-1.5 w-7 rounded-full bg-plum/25" />
      <span className="h-3 w-9 rounded-full bg-plum" />
    </div>
  );
}

function StepTileDedicate() {
  return (
    <div aria-hidden className="flex size-16 shrink-0 items-center justify-center gap-[3px] rounded-2xl bg-peach-soft md:hidden">
      {[38, 70, 100, 58, 84, 46, 72].map((height, i) => (
        <span key={i} className="w-[3px] rounded-full bg-plum" style={{ height: `${height * 0.4}%` }} />
      ))}
    </div>
  );
}

function StepTileOpen() {
  return (
    <div aria-hidden className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-mist md:hidden">
      <Vinyl className="absolute left-[42%] w-9" />
      <span className="relative z-10 -ml-3 flex size-9 -rotate-6 items-center justify-center rounded-md bg-rose-light shadow-card">
        <Heart className="size-4 fill-plum text-plum" />
      </span>
    </div>
  );
}

const STEPS = [
  { key: "create", Panel: StepPanelCreate, Tile: StepTileCreate },
  { key: "dedicate", Panel: StepPanelDedicate, Tile: StepTileDedicate },
  { key: "open", Panel: StepPanelOpen, Tile: StepTileOpen },
] as const;

function Steps() {
  const { t } = useTranslation();
  return (
    <section id="serenata" className="mx-auto max-w-[1304px] scroll-mt-6 px-5 py-16 sm:px-8 md:py-20">
      <h2 className="text-[2.2rem] leading-tight font-extrabold text-ink sm:text-[3.2rem]">
        {t("landing.steps.titleLead")} <em className="text-rose">{t("landing.steps.titleAccent")}</em>
      </h2>
      <ol className="mt-8 grid gap-7 md:grid-cols-3 md:gap-5">
        {STEPS.map(({ key, Panel, Tile }) => (
          <li key={key} className="flex items-start gap-4 md:block">
            <Tile />
            <div className="hidden md:block">
              <Panel />
            </div>
            <div className="min-w-0">
              <h3 className="font-sans text-[1.06rem] font-bold text-ink md:mt-5 md:text-[1.02rem]">{t(`landing.steps.${key}.title`)}</h3>
              <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-soft md:text-[0.92rem]">{t(`landing.steps.${key}.text`)}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export { Steps };
