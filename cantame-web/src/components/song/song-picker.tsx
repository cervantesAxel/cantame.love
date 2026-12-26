import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import type { SongSearchResult } from "@/types/song";
import { SongRow } from "./song-row";
import { SongSearch } from "./song-search";

type SongPickerProps = {
  selected: SongSearchResult | null;
  onSelect: (song: SongSearchResult | null) => void;
};

function SongPicker({ selected, onSelect }: SongPickerProps) {
  const { t } = useTranslation();
  if (selected) {
    return (
      <div className="space-y-3">
        <ul>
          <SongRow song={selected} selected />
        </ul>
        <Button variant="ghost" size="sm" onClick={() => onSelect(null)}>
          {t("song.change")}
        </Button>
      </div>
    );
  }

  return <SongSearch onSelect={onSelect} />;
}

export { SongPicker };
