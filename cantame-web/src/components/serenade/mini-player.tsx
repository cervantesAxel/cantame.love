import { useTranslation } from "react-i18next";
import { PlayButton } from "@/components/song/play-button";
import { CoverArt } from "@/components/vinyl/cover-art";
import type useSongPreview from "@/hooks/use-song-preview";
import { cn } from "@/lib/cn";
import { senderLabel } from "@/lib/dedication";
import type { Dedication } from "@/types/dedication";

/**
 * The small player of the phone: a bar over the bottom navigation that appears only while the big player is
 * off the screen, so the music can be paused or resumed from anywhere on the page. It drives the same audio.
 */
function MiniPlayer({
  dedication,
  preview,
  show,
}: {
  dedication: Dedication;
  preview: ReturnType<typeof useSongPreview>;
  show: boolean;
}) {
  const { t } = useTranslation();
  const { song } = dedication;

  return (
    <div
      role="region"
      aria-label={t("player.mini")}
      inert={!show}
      className={cn(
        "fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 border-t border-white/10 bg-plum text-white shadow-[0_-10px_24px_-14px_rgb(0_0_0/0.55)] transition duration-200 md:hidden motion-reduce:transition-none",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0",
      )}
    >
      <div className="mx-auto flex max-w-md items-center gap-3 px-5 py-2">
        <CoverArt seed={song.externalId} src={song.thumbnailUrl ?? undefined} resolution={200} className="size-10 rounded-lg" />
        <p className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-[0.92rem] font-bold">{song.title}</span>
          <span className="block truncate text-[0.78rem] text-mist">{senderLabel(dedication, t)}</span>
        </p>
        <PlayButton status={preview.status} onToggle={() => void preview.toggle()} label={song.title} tone="peach" className="size-10" />
      </div>
    </div>
  );
}

export { MiniPlayer };
