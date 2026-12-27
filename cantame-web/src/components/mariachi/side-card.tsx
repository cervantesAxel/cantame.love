import { Eye } from "lucide-react";
import { type ReactNode, useId } from "react";
import { useTranslation } from "react-i18next";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/cn";
import { OWN_SONGS_LIMIT } from "@/lib/mariachi";
import type { PortraitSideDetail } from "@/types/portrait";
import { SideFigure } from "./side-figure";

type SideCardProps = {
  side: PortraitSideDetail;
  /** The side the owner picks the songs for; the other is the one the others dress */
  mine: boolean;
  archived: boolean;
  /** Whether the people who open the link can see this figure */
  visible: boolean;
  visibilityPending: boolean;
  onVisibleChange: (visible: boolean) => void;
  /** A line about the side that stays visible on a phone too, e.g. when its songs were sealed */
  note?: string;
  /** What goes under the figure: the songs and what to do with them */
  children: ReactNode;
  className?: string;
};

/**
 * One of the two cards of the editor: the figure, what it is, whether the link shows it, and the songs that dress
 * it underneath, so adding a song changes the figure right above it. On a phone only one card shows at a time (the
 * tabs choose), so the title is the tab's and the card begins with the figure.
 */
function SideCard({ side, mine, archived, visible, visibilityPending, onVisibleChange, note, children, className }: SideCardProps) {
  const { t } = useTranslation();
  const switchId = useId();
  const title = t(mine ? "mariachi.builder.stage.mine" : "mariachi.builder.stage.others");

  return (
    <section aria-label={title} className={cn("flex flex-col rounded-[32px] bg-white p-5 shadow-soft sm:p-7", className)}>
      <div className="flex flex-col items-center gap-4 lg:flex-row lg:items-start lg:gap-6">
        <div className="w-[11rem] shrink-0 sm:w-[12rem] lg:w-[10.5rem] lg:rounded-[22px] lg:bg-mist/70 lg:p-3">
          <SideFigure look={side.look} songCount={side.songCount} label={title} animate />
        </div>
        <div className="w-full min-w-0 lg:flex-1 lg:self-center">
          <div className="max-lg:hidden">
            <h2 className="text-[1.9rem] leading-tight font-extrabold text-ink">{title}</h2>
            {!archived && <p className="mt-1 text-ink-soft">{t(mine ? "mariachi.builder.stage.mineHint" : "mariachi.builder.stage.othersHint")}</p>}
            <p className="mt-3 font-semibold text-rose">
              {side.songCount === 0
                ? t(archived ? "mariachi.builder.stage.emptyDone" : "mariachi.builder.stage.empty")
                : mine
                  ? t("mariachi.builder.stage.ownCount", { count: side.songCount, max: OWN_SONGS_LIMIT })
                  : t("mariachi.builder.stage.songs", { count: side.songCount })}
            </p>
          </div>
          <div className="flex items-center justify-between gap-4 lg:mt-5 lg:border-t lg:border-plum/10 lg:pt-4">
            <label htmlFor={switchId} className="flex cursor-pointer items-center gap-2 font-semibold text-ink">
              <Eye aria-hidden className="size-[1.15rem] text-plum" />
              {t("mariachi.builder.visible")}
            </label>
            <Switch id={switchId} checked={visible} disabled={visibilityPending} onCheckedChange={onVisibleChange} />
          </div>
        </div>
      </div>
      <div className="mt-6 flex-1 space-y-3">
        {note && <p className="rounded-2xl bg-mist/70 px-4 py-3 text-[0.92rem] text-ink-soft">{note}</p>}
        {children}
      </div>
    </section>
  );
}

export { SideCard };
