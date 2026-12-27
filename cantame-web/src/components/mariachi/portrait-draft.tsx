import { useTranslation } from "react-i18next";
import { OWN_SONGS_LIMIT } from "@/lib/mariachi";
import type { Portrait } from "@/types/portrait";
import { DiscardPortrait } from "./discard-portrait";
import { OwnProgress } from "./own-progress";
import { OwnSongsPanel } from "./own-songs-panel";
import { SealPortrait } from "./seal-portrait";
import { SideFigure } from "./side-figure";

/**
 * The creation screen: the mariachi being built and the songs that dress it, side by side so that picking a song and
 * seeing the figure change happen in the same place (on a phone the figure sits right above the songs). It ends in the
 * one decision that cannot be undone, and in the way out.
 */
function PortraitDraft({ portrait }: { portrait: Portrait }) {
  const { t } = useTranslation();
  const count = portrait.self.songCount;
  const title = t("mariachi.builder.stage.mine");

  return (
    <div className="space-y-6">
      {/* grid-cols-1 is minmax(0, 1fr): without it the widest thing inside (the search results) widens the column on a phone */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <section aria-label={title} className="rounded-[32px] bg-white p-5 shadow-soft sm:p-7 lg:sticky lg:top-6">
          <div className="mx-auto w-[8.5rem] sm:w-[13rem]">
            <SideFigure look={portrait.self.look} songCount={count} label={title} animate />
          </div>
          <p className="mt-4 text-center font-semibold text-rose">
            {count === 0 ? t("mariachi.builder.stage.empty") : t("mariachi.builder.stage.ownCount", { count, max: OWN_SONGS_LIMIT })}
          </p>
          <OwnProgress count={count} className="justify-center" />
        </section>

        <section aria-label={t("mariachi.draft.songsTitle")} className="rounded-[32px] bg-white p-5 shadow-soft sm:p-7">
          <h2 className="text-[1.6rem] leading-tight font-extrabold text-ink">{t("mariachi.draft.songsTitle")}</h2>
          <p className="mt-1 mb-4 text-ink-soft">{t("mariachi.draft.songsHint")}</p>
          <OwnSongsPanel slug={portrait.slug} locked={false} />
        </section>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <SealPortrait slug={portrait.slug} songCount={count} />
        <DiscardPortrait slug={portrait.slug} />
      </div>
    </div>
  );
}

export { PortraitDraft };
