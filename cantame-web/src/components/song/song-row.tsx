import { Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import useSongPreview from "@/hooks/use-song-preview";
import { cn } from "@/lib/cn";
import type { SongSearchResult } from "@/types/song";
import { PlayButton } from "./play-button";
import { SongArt } from "./song-art";

type SongRowProps = {
  song: SongSearchResult;
  selected?: boolean;
  onSelect?: (song: SongSearchResult) => void;
  /** The words of the button, when "Elegir" / "Elegida" are not the right ones */
  actionLabel?: string;
  selectedLabel?: string;
  /** Not pickable right now (already taken, or something is being sent) */
  disabled?: boolean;
  busy?: boolean;
};

function SongRow({ song, selected = false, onSelect, actionLabel, selectedLabel, disabled = false, busy = false }: SongRowProps) {
  const { t } = useTranslation();
  const preview = useSongPreview({ externalId: song.externalId, previewUrl: song.previewUrl });

  return (
    <li
      className={cn(
        "flex items-center gap-3 rounded-2xl border bg-white p-3 transition",
        selected ? "border-rose shadow-soft" : "border-plum/10 hover:border-rose-light",
      )}
    >
      <SongArt seed={song.externalId} src={song.artworkUrl} className="size-14" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold text-ink">{song.title}</p>
        <p className="truncate text-sm text-ink-soft">{song.artist}</p>
      </div>
      {song.previewUrl && <PlayButton status={preview.status} onToggle={() => void preview.toggle()} label={song.title} />}
      {onSelect && (
        <Button
          size="sm"
          variant={selected ? "rose" : "soft"}
          className="px-4"
          onClick={() => onSelect(song)}
          aria-pressed={selected}
          disabled={disabled}
          aria-busy={busy || undefined}
        >
          {selected ? <Check /> : null}
          {selected ? (selectedLabel ?? t("song.selected")) : (actionLabel ?? t("song.choose"))}
        </Button>
      )}
    </li>
  );
}

export { SongRow };
