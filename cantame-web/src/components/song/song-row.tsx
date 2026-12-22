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
};

function SongRow({ song, selected = false, onSelect }: SongRowProps) {
  const { t } = useTranslation();
  const preview = useSongPreview({ externalId: song.externalId, previewUrl: song.previewUrl });

  return (
    <li
      className={cn(
        "flex items-center gap-3 rounded-3xl border bg-white p-3 transition",
        selected ? "border-rose-400 shadow-soft" : "border-ink-800/5 hover:border-rose-300",
      )}
    >
      <SongArt seed={song.externalId} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-ink-900">{song.title}</p>
        <p className="truncate text-sm text-ink-500">{song.artist}</p>
      </div>
      {song.previewUrl && <PlayButton status={preview.status} onToggle={() => void preview.toggle()} label={song.title} />}
      {onSelect && (
        <Button size="sm" variant={selected ? "rose" : "soft"} onClick={() => onSelect(song)} aria-pressed={selected}>
          {selected ? <Check /> : null}
          {selected ? t("song.selected") : t("song.choose")}
        </Button>
      )}
    </li>
  );
}

export { SongRow };
