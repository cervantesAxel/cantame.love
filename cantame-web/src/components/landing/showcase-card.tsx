import { Heart, Play } from "lucide-react";
import { useTranslation } from "react-i18next";

/** The tilted "dedication" card of the landing: a sample of what a serenade holds, not real data */
function ShowcaseCard() {
  const { t } = useTranslation();
  return (
    <div className="relative mx-auto w-full max-w-sm animate-rise [animation-delay:150ms]">
      <div aria-hidden className="absolute -inset-8 -z-10 rounded-full bg-blush-300/60 blur-3xl" />
      <div className="-rotate-3 rounded-[2rem] bg-white p-5 shadow-card transition-transform duration-500 hover:rotate-0">
        <div className="flex items-center justify-between px-1">
          <p className="font-display text-sm font-bold text-ink-900">{t("landing.card.header")}</p>
          <span aria-hidden className="flex gap-0.5">
            {[0, 1, 2].map((dot) => (
              <span key={dot} className="size-1 rounded-full bg-rose-500" />
            ))}
          </span>
        </div>

        <div className="relative mt-3 aspect-square overflow-hidden rounded-3xl bg-linear-to-b from-lilac via-peach to-plum">
          <div aria-hidden className="absolute inset-x-0 top-[38%] h-px bg-white/30" />
          <div aria-hidden className="absolute inset-x-8 top-[46%] h-px bg-white/25" />
          <div aria-hidden className="absolute inset-x-14 top-[54%] h-px bg-white/20" />
          <span className="absolute left-1/2 top-[44%] flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-ink-800 shadow-lg backdrop-blur">
            <Play className="size-6 translate-x-0.5 fill-current" />
          </span>
          <Heart aria-hidden className="absolute left-1/2 top-[64%] size-14 -translate-x-1/2 fill-peach/80 text-peach/80" />
        </div>

        <div className="px-1 pt-4 pb-1">
          <p className="font-display text-xl font-bold text-ink-900">{t("landing.card.title")}</p>
          <p className="mt-1 text-sm text-ink-500">{t("landing.card.subtitle")}</p>
          <div aria-hidden className="mt-4 h-1.5 overflow-hidden rounded-full bg-blush-200">
            <div className="h-full w-[38%] rounded-full bg-rose-500" />
          </div>
        </div>
      </div>

      <div className="absolute -right-3 top-20 rotate-2 rounded-2xl bg-white px-4 py-3 shadow-soft sm:-right-10">
        <p className="text-sm font-bold text-ink-900">{t("landing.card.chipTitle")}</p>
        <p className="text-sm text-ink-400">{t("landing.card.chipText")} ✨</p>
      </div>
    </div>
  );
}

export { ShowcaseCard };
