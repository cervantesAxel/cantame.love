import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { PlayButton } from "@/components/song/play-button";
import { CoverArt } from "@/components/vinyl/cover-art";
import { Vinyl } from "@/components/vinyl/vinyl";
import { Waveform } from "@/components/vinyl/waveform";
import useSongPreview from "@/hooks/use-song-preview";
import { useAudioPlayerStore } from "@/store/audio-player";
import { queueId } from "@/hooks/use-listen-all";
import type { CardFormat, PlannedCard } from "@/lib/card-format";
import { cn } from "@/lib/cn";
import { senderLabel } from "@/lib/dedication";
import { describeError } from "@/lib/error-message";
import type { Dedication } from "@/types/dedication";

/** Playback of one card: its clip, and the error as a message the first time it fails */
function useCardPlayer(dedication: Dedication) {
  const { t } = useTranslation();
  const { song } = dedication;
  const preview = useSongPreview({ externalId: song.externalId });
  useEffect(() => {
    if (preview.status === "error" && preview.error) {
      toast.error(describeError(preview.error, t), { id: `preview-${song.externalId}` });
    }
  }, [preview.status, preview.error, song.externalId, t]);
  return preview;
}

type CardProps = { dedication: Dedication };

function SongLine({ dedication, preview, tone, light = false }: CardProps & { preview: ReturnType<typeof useCardPlayer>; tone: "rose" | "peach" | "soft"; light?: boolean }) {
  const { song } = dedication;
  return (
    <div className="flex items-center gap-3">
      <PlayButton status={preview.status} onToggle={() => void preview.toggle()} label={song.title} tone={tone} className="size-10" />
      <p className="min-w-0 text-[0.85rem] leading-tight">
        <span className={cn("block truncate font-bold", light ? "text-white" : "text-ink")}>{song.title}</span>
        <span className={cn("block truncate", light ? "text-mist" : "text-ink-soft")}>{song.artist}</span>
      </p>
    </div>
  );
}

/** Wide, dark: the cover with its spinning record and the message */
function FeaturedCard({ dedication }: CardProps) {
  const { t } = useTranslation();
  const preview = useCardPlayer(dedication);
  const { song } = dedication;
  return (
    <div className="grid h-full items-center gap-6 rounded-[28px] bg-plum p-6 text-mist sm:grid-cols-[0.9fr_1.1fr] sm:p-8">
      <div className="relative flex items-center">
        <CoverArt seed={song.externalId} src={song.thumbnailUrl ?? undefined} resolution={600} className="relative z-10 w-[68%] shadow-card" />
        <Vinyl spinning={preview.status === "playing"} className="-ml-[22%] w-[58%]" />
      </div>
      <div>
        <blockquote className="font-display text-[1.45rem] leading-[1.2] font-bold text-white italic sm:text-[1.65rem]">
          “{dedication.message}”
        </blockquote>
        <div className="mt-5">
          <SongLine dedication={dedication} preview={preview} tone="peach" light />
        </div>
        <p className="mt-4 text-[0.8rem] font-semibold">{senderLabel(dedication, t)}</p>
      </div>
    </div>
  );
}

/** Pink, only words: the message first, the song small underneath */
function MessageCard({ dedication }: CardProps) {
  const { t } = useTranslation();
  const preview = useCardPlayer(dedication);
  return (
    <div className="flex h-full flex-col justify-between gap-6 rounded-[28px] bg-blush p-6 sm:p-8">
      <blockquote className="font-display text-[1.4rem] leading-[1.25] font-bold text-ink italic sm:text-[1.55rem]">
        “{dedication.message}”
      </blockquote>
      <div>
        <p className="mb-3 text-[0.82rem] font-bold text-rose">{senderLabel(dedication, t)}</p>
        <SongLine dedication={dedication} preview={preview} tone="rose" />
      </div>
    </div>
  );
}

/** A big cover on top, the song and the message below. Wide, it lays them side by side. */
function CoverCard({ dedication, wide }: CardProps & { wide: boolean }) {
  const { t } = useTranslation();
  const preview = useCardPlayer(dedication);
  const { song } = dedication;
  return (
    <div className={cn("flex h-full flex-col overflow-hidden rounded-[28px] bg-white shadow-soft", wide && "lg:flex-row lg:items-center")}>
      <CoverArt
        seed={song.externalId}
        src={song.thumbnailUrl ?? undefined}
        resolution={600}
        className={cn("aspect-[5/3] w-full rounded-none", wide && "lg:m-6 lg:aspect-square lg:w-[34%] lg:shrink-0 lg:rounded-[18px]")}
      />
      <div className={cn("flex flex-1 flex-col gap-3 p-6", wide && "lg:py-8 lg:pl-2")}>
        <SongLine dedication={dedication} preview={preview} tone="rose" />
        {dedication.message && <p className="text-[0.88rem] leading-relaxed text-ink-soft">{dedication.message}</p>}
        <p className="mt-auto text-[0.82rem] font-bold text-rose">{senderLabel(dedication, t)}</p>
      </div>
    </div>
  );
}

/** Lilac: the song at the top and the message in a speech bubble */
function BubbleCard({ dedication }: CardProps) {
  const { t } = useTranslation();
  const preview = useCardPlayer(dedication);
  const { song } = dedication;
  return (
    <div className="flex h-full flex-col gap-5 rounded-[28px] bg-mist p-6">
      <div className="flex items-center gap-3">
        <CoverArt seed={song.externalId} src={song.thumbnailUrl ?? undefined} resolution={200} className="size-14 shrink-0" />
        <p className="min-w-0 text-[0.85rem] leading-tight">
          <span className="block truncate font-bold text-ink">{song.title}</span>
          <span className="block truncate text-ink-soft">{song.artist}</span>
        </p>
      </div>
      {dedication.message && (
        <p className="rounded-2xl bg-white px-4 py-3 text-[0.9rem] leading-relaxed text-ink-soft">{dedication.message}</p>
      )}
      <div className="mt-auto flex items-center justify-between">
        <p className="text-[0.82rem] font-semibold text-ink-soft">{senderLabel(dedication, t)}</p>
        <PlayButton status={preview.status} onToggle={() => void preview.toggle()} label={song.title} className="bg-plum hover:bg-vinyl" />
      </div>
    </div>
  );
}

/** Rose: the message and the sound of the clip */
function WaveCard({ dedication }: CardProps) {
  const { t } = useTranslation();
  const preview = useCardPlayer(dedication);
  const { song } = dedication;
  return (
    <div className="flex h-full flex-col gap-5 rounded-[28px] bg-rose p-6 text-white">
      <blockquote className="font-display text-[1.3rem] leading-[1.25] font-bold italic">“{dedication.message}”</blockquote>
      <Waveform
        seed={song.externalId}
        bars={36}
        progress={preview.progress}
        playedClassName="bg-peach"
        restClassName="bg-white/45"
        className="h-8"
      />
      <SongLine dedication={dedication} preview={preview} tone="soft" light />
      <p className="mt-auto text-[0.82rem] font-semibold text-peach-soft">{senderLabel(dedication, t)}</p>
    </div>
  );
}

function renderCard({ dedication, format, span }: PlannedCard) {
  switch (format satisfies CardFormat) {
    case "featured":
      return <FeaturedCard dedication={dedication} />;
    case "message":
      return <MessageCard dedication={dedication} />;
    case "cover":
      return <CoverCard dedication={dedication} wide={span >= 6} />;
    case "bubble":
      return <BubbleCard dedication={dedication} />;
    case "wave":
      return <WaveCard dedication={dedication} />;
  }
}

/** One card of the grid. While "Escuchar todas" is on its song, the card shows a ring so you can follow it. */
function PublicCard({ card }: { card: PlannedCard }) {
  const sounding = useAudioPlayerStore((state) => state.playingId === queueId(card.dedication.song.externalId));
  return (
    <li
      data-sounding={sounding}
      className={cn(
        "rounded-[28px] transition-shadow motion-reduce:transition-none",
        sounding && "ring-4 ring-rose/50 ring-offset-4 ring-offset-paper",
        card.className,
      )}
    >
      {renderCard(card)}
    </li>
  );
}

export { PublicCard };
