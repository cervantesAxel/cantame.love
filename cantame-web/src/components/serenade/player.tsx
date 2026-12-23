import { SkipBack, SkipForward } from "lucide-react";
import { type RefObject, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { PlayButton } from "@/components/song/play-button";
import { Switch } from "@/components/ui/switch";
import { CoverArt } from "@/components/vinyl/cover-art";
import { Vinyl } from "@/components/vinyl/vinyl";
import { Waveform } from "@/components/vinyl/waveform";
import useInView from "@/hooks/use-in-view";
import useSongPreview from "@/hooks/use-song-preview";
import { cn } from "@/lib/cn";
import { formatClock, senderLabel } from "@/lib/dedication";
import { describeError } from "@/lib/error-message";
import type { Dedication } from "@/types/dedication";
import { MiniPlayer } from "./mini-player";

/** A preview lasts about this long; shown until the real length is known */
const CLIP_SECONDS = 30;

type PlayerProps = {
  dedication: Dedication;
  /** Start playing as soon as it appears (the person just picked this disc) */
  autoPlay: boolean;
  onVisibilityChange: (visible: boolean) => void;
  visibilityPending: boolean;
  onStory?: () => void;
  /** The previous and next discs of the list, for the buttons of the phone. Missing at the ends. */
  onPrev?: () => void;
  onNext?: () => void;
};

type Preview = ReturnType<typeof useSongPreview>;

/**
 * The player of the opened serenade. The audio lives here, above both the big player and the small one of the
 * phone, so the two always show and control the same song.
 */
function Player(props: PlayerProps) {
  const { dedication, autoPlay } = props;
  const { t } = useTranslation();
  const { song } = dedication;
  const preview = useSongPreview({ externalId: song.externalId });
  const stageRef = useRef<HTMLDivElement>(null);
  const stageInView = useInView(stageRef);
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

  return (
    <>
      <BigPlayer {...props} preview={preview} stageRef={stageRef} />
      <MiniPlayer dedication={dedication} preview={preview} show={!stageInView} />
    </>
  );
}

/** The big player: the disc spins only while its clip plays */
function BigPlayer({
  dedication,
  onVisibilityChange,
  visibilityPending,
  onStory,
  onPrev,
  onNext,
  preview,
  stageRef,
}: PlayerProps & { preview: Preview; stageRef: RefObject<HTMLDivElement | null> }) {
  const { t } = useTranslation();
  const { song } = dedication;
  const playing = preview.status === "playing";
  const visible = dedication.status === "VISIBLE";
  const total = preview.duration > 0 ? preview.duration : CLIP_SECONDS;

  return (
    <div ref={stageRef} className="grid items-center gap-8 md:gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
      <div className="relative mx-auto flex w-full max-w-[34rem] items-center">
        <CoverArt seed={song.externalId} src={song.thumbnailUrl ?? undefined} resolution={600} className="relative z-10 w-[64%] shadow-card" />
        <Vinyl spinning={playing} className="-ml-[18%] w-[58%]" />
      </div>
      <div className="min-w-0">
        <p className="text-[0.9rem] font-semibold text-mist">{senderLabel(dedication, t)}</p>
        {dedication.message ? (
          <blockquote className="mt-3 font-display text-[1.75rem] leading-[1.2] font-bold text-white italic sm:text-[2.25rem]">
            “{dedication.message}”
          </blockquote>
        ) : (
          <p className="mt-3 font-display text-xl text-mist italic">{t("player.noMessage")}</p>
        )}
        <div className="mt-7 flex items-center gap-4 md:mt-8">
          {/* On a phone the play button is the big one of the controls row below */}
          <PlayButton
            status={preview.status}
            onToggle={() => void preview.toggle()}
            label={song.title}
            tone="peach"
            className="size-12 max-md:hidden"
          />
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

        <div className="mt-5 flex items-center justify-center gap-8 md:hidden">
          <button
            type="button"
            onClick={onPrev}
            disabled={!onPrev}
            aria-label={t("player.prev")}
            className="inline-flex size-12 items-center justify-center rounded-full text-white outline-none transition hover:bg-white/10 focus-visible:ring-4 focus-visible:ring-rose/40 disabled:opacity-30"
          >
            <SkipBack aria-hidden className="size-5 fill-current" />
          </button>
          <PlayButton
            status={preview.status}
            onToggle={() => void preview.toggle()}
            label={song.title}
            tone="peach"
            className="size-16 [&_svg]:size-6"
          />
          <button
            type="button"
            onClick={onNext}
            disabled={!onNext}
            aria-label={t("player.next")}
            className="inline-flex size-12 items-center justify-center rounded-full text-white outline-none transition hover:bg-white/10 focus-visible:ring-4 focus-visible:ring-rose/40 disabled:opacity-30"
          >
            <SkipForward aria-hidden className="size-5 fill-current" />
          </button>
        </div>

        <div className="mt-7 flex flex-col gap-4 md:flex-row md:flex-wrap md:items-center md:gap-x-8 md:gap-y-3">
          <label
            className={cn(
              "flex min-h-11 cursor-pointer items-center justify-between gap-3 text-[0.95rem] font-medium text-white",
              "max-md:flex-row-reverse md:justify-start md:text-[0.9rem]",
            )}
          >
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
            <>
              <button
                type="button"
                onClick={onStory}
                className="inline-flex h-14 w-full items-center justify-center rounded-full bg-plum-mid font-semibold text-white outline-none transition hover:bg-[#6a4890] focus-visible:ring-4 focus-visible:ring-rose/40 md:hidden"
              >
                {t("player.story")}
              </button>
              <button
                type="button"
                onClick={onStory}
                className="min-h-11 rounded-sm text-[0.9rem] font-bold text-white underline underline-offset-4 decoration-2 outline-none hover:text-peach focus-visible:ring-4 focus-visible:ring-rose/40 max-md:hidden"
              >
                {t("player.story")}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export { Player };
