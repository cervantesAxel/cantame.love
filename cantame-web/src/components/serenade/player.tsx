import { SkipBack, SkipForward } from "lucide-react";
import { type ReactNode, type RefObject, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { PlayButton } from "@/components/song/play-button";
import { Switch } from "@/components/ui/switch";
import { CoverArt } from "@/components/vinyl/cover-art";
import { Vinyl } from "@/components/vinyl/vinyl";
import { Waveform } from "@/components/vinyl/waveform";
import useInView from "@/hooks/use-in-view";
import useSongPreview from "@/hooks/use-song-preview";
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
  /** Tells the list of discs whether this one is sounding, so it can say so. It must be a stable function. */
  onPlayingChange?: (playing: boolean) => void;
};

type Preview = ReturnType<typeof useSongPreview>;

/**
 * The player of the opened serenade. The audio lives here, above both the big player and the small one of the
 * phone, so the two always show and control the same song.
 */
function Player(props: PlayerProps) {
  const { dedication, autoPlay, onPlayingChange } = props;
  const { t } = useTranslation();
  const { song } = dedication;
  const preview = useSongPreview({ externalId: song.externalId });
  const stageRef = useRef<HTMLDivElement>(null);
  const stageInView = useInView(stageRef);
  const { toggle } = preview;
  const playing = preview.status === "playing";

  useEffect(() => {
    onPlayingChange?.(playing);
    return () => onPlayingChange?.(false);
  }, [playing, onPlayingChange]);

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

  const hasMessage = Boolean(dedication.message);

  return (
    <div ref={stageRef} className="grid items-center gap-6 sm:gap-8 md:gap-10 md:grid-cols-[minmax(0,15rem)_1fr] md:items-start lg:grid-cols-[minmax(0,17rem)_1fr]">
      {/* A phone gets a small cover so the controls fit on the first screen; the record peeks out from behind it */}
      <div className="relative mx-auto flex w-full max-w-[13.5rem] items-center md:max-w-none">
        <CoverArt seed={song.externalId} src={song.thumbnailUrl ?? undefined} resolution={600} className="relative z-10 w-[64%] shadow-card" />
        <Vinyl spinning={playing} className="-ml-[18%] w-[58%]" />
      </div>
      <div className="min-w-0">
        <p className="text-[0.9rem] font-semibold text-peach">{senderLabel(dedication, t)}</p>
        {hasMessage ? (
          <blockquote className="mt-2 font-display text-[1.4rem] leading-[1.2] font-bold text-white italic sm:text-[2rem]">
            “{dedication.message}”
          </blockquote>
        ) : (
          // Without a message the song is the dedication: it is the big text, and it is not a quote
          <p className="mt-2 font-display text-[1.6rem] leading-[1.15] font-bold text-white sm:text-[2.2rem]">{song.title}</p>
        )}
        <div className="mt-4 flex items-center gap-4 md:mt-6">
          <p className="min-w-0 flex-1 truncate text-[0.95rem]">
            {hasMessage && <span className="font-bold text-white">{song.title} </span>}
            <span className="text-mist">{song.artist}</span>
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
          className="mt-3 h-9"
        />

        <div className="mt-4 flex items-center justify-center gap-8 md:mt-5 md:justify-start md:gap-5">
          <StepButton onClick={onPrev} label={t("player.prev")}>
            <SkipBack aria-hidden className="size-5 fill-current" />
          </StepButton>
          <PlayButton
            status={preview.status}
            onToggle={() => void preview.toggle()}
            label={song.title}
            tone="peach"
            className="size-16 md:size-14 [&_svg]:size-6"
          />
          <StepButton onClick={onNext} label={t("player.next")}>
            <SkipForward aria-hidden className="size-5 fill-current" />
          </StepButton>
        </div>

        <div className="mt-5 flex flex-col gap-3 md:mt-6 md:flex-row md:flex-wrap md:items-center md:gap-x-8 md:gap-y-3">
          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-[0.95rem] font-medium text-white max-md:flex-row-reverse md:justify-start md:text-[0.9rem]">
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
                className="inline-flex h-12 w-full items-center justify-center rounded-full bg-plum-mid font-semibold text-white outline-none transition hover:bg-[#6a4890] focus-visible:ring-4 focus-visible:ring-rose/40 md:hidden"
              >
                {t("player.story")}
              </button>
              <button
                type="button"
                onClick={onStory}
                className="min-h-11 rounded-full bg-plum-mid px-5 text-[0.9rem] font-bold text-white outline-none transition hover:bg-[#6a4890] focus-visible:ring-4 focus-visible:ring-rose/40 max-md:hidden"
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

/** Previous and next disc: dimmed at the ends of the list */
function StepButton({ onClick, label, children }: { onClick?: () => void; label: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      aria-label={label}
      className="inline-flex size-12 items-center justify-center rounded-full text-white outline-none transition hover:bg-white/10 focus-visible:ring-4 focus-visible:ring-rose/40 disabled:opacity-30"
    >
      {children}
    </button>
  );
}

export { Player };
