import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { PlayButton } from "@/components/song/play-button";
import { Switch } from "@/components/ui/switch";
import { CoverArt } from "@/components/vinyl/cover-art";
import { Vinyl } from "@/components/vinyl/vinyl";
import { Waveform } from "@/components/vinyl/waveform";
import useSongPreview from "@/hooks/use-song-preview";
import { describeError } from "@/lib/error-message";
import { formatClock, senderLabel } from "@/lib/dedication";
import type { Dedication } from "@/types/dedication";

/** A preview lasts about this long; shown until the real length is known */
const CLIP_SECONDS = 30;

type PlayerProps = {
  dedication: Dedication;
  /** Start playing as soon as it appears (the person just picked this disc) */
  autoPlay: boolean;
  onVisibilityChange: (visible: boolean) => void;
  visibilityPending: boolean;
  onStory?: () => void;
};

/** The big player of the opened serenade: the disc spins only while its clip plays */
function Player({ dedication, autoPlay, onVisibilityChange, visibilityPending, onStory }: PlayerProps) {
  const { t } = useTranslation();
  const { song } = dedication;
  const preview = useSongPreview({ externalId: song.externalId });
  const playing = preview.status === "playing";
  const { toggle } = preview;

  useEffect(() => {
    if (autoPlay) void toggle();
    // Only when this disc appears: the player is remounted (keyed) for each disc
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (preview.status === "error" && preview.error) {
      toast.error(describeError(preview.error, t), { id: `preview-${song.externalId}` });
    }
  }, [preview.status, preview.error, song.externalId, t]);

  const visible = dedication.status === "VISIBLE";
  const total = preview.duration > 0 ? preview.duration : CLIP_SECONDS;

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
      <div className="relative mx-auto flex w-full max-w-[34rem] items-center">
        <CoverArt seed={song.externalId} src={song.thumbnailUrl ?? undefined} resolution={600} className="relative z-10 w-[64%] shadow-card" />
        <Vinyl spinning={playing} className="-ml-[18%] w-[58%]" />
      </div>

      <div className="min-w-0">
        <p className="text-[0.85rem] font-semibold text-mist">{senderLabel(dedication, t)}</p>
        {dedication.message ? (
          <blockquote className="mt-3 font-display text-[1.75rem] leading-[1.2] font-bold text-white italic sm:text-[2.25rem]">
            “{dedication.message}”
          </blockquote>
        ) : (
          <p className="mt-3 font-display text-xl text-mist italic">{t("player.noMessage")}</p>
        )}

        <div className="mt-8 flex items-center gap-4">
          <PlayButton status={preview.status} onToggle={() => void toggle()} label={song.title} tone="peach" className="size-12" />
          <p className="min-w-0 flex-1 truncate text-[0.95rem]">
            <span className="font-bold text-white">{song.title}</span> <span className="text-mist">{song.artist}</span>
          </p>
          <p className="text-[0.85rem] text-mist tabular-nums" aria-hidden>
            {formatClock(playing || preview.elapsed > 0 ? preview.elapsed : total)}
          </p>
        </div>

        <Waveform
          seed={song.externalId}
          bars={56}
          progress={preview.progress}
          playedClassName="bg-peach"
          restClassName="bg-mist/35"
          className="mt-4 h-9"
        />

        <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-3">
          <label className="flex cursor-pointer items-center gap-3 text-[0.9rem] font-medium text-white">
            <Switch
              checked={visible}
              disabled={visibilityPending}
              onCheckedChange={onVisibilityChange}
              className="data-[state=checked]:bg-rose-light data-[state=unchecked]:bg-mist/30"
              aria-label={t("dedication.visibleToggle", { title: song.title })}
            />
            {t("player.showOnPage")}
          </label>
          {onStory && (
            <button
              type="button"
              onClick={onStory}
              className="min-h-11 rounded-sm text-[0.9rem] font-bold text-white underline underline-offset-4 decoration-2 outline-none hover:text-peach focus-visible:ring-4 focus-visible:ring-rose/40"
            >
              {t("player.story")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export { Player };
