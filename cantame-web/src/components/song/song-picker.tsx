import { Search } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { SEARCH_MIN_LENGTH } from "@/fetchers/song/search-songs";
import useSearchSongs from "@/hooks/queries/use-search-songs";
import useDebouncedValue from "@/hooks/use-debounced-value";
import { describeError } from "@/lib/error-message";
import type { SongSearchResult } from "@/types/song";
import { SongRow } from "./song-row";

type SongPickerProps = {
  selected: SongSearchResult | null;
  onSelect: (song: SongSearchResult | null) => void;
};

const SEARCH_DELAY_MS = 350;

function SongPicker({ selected, onSelect }: SongPickerProps) {
  const { t } = useTranslation();
  const [term, setTerm] = useState("");
  const debounced = useDebouncedValue(term, SEARCH_DELAY_MS);
  const search = useSearchSongs(debounced);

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

  const typedEnough = term.trim().length >= SEARCH_MIN_LENGTH;
  const waiting = typedEnough && (term !== debounced || (search.isFetching && !search.data));

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-400" />
        <Input
          type="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder={t("song.searchPlaceholder")}
          aria-label={t("song.searchLabel")}
          maxLength={100}
          autoComplete="off"
          className="pl-12"
        />
      </div>

      {!typedEnough ? (
        <p className="px-1 text-sm text-ink-400">{t("song.searchHint")}</p>
      ) : waiting ? (
        <div className="space-y-3" aria-busy>
          {[0, 1, 2].map((row) => (
            <Skeleton key={row} className="h-[74px] rounded-3xl" />
          ))}
        </div>
      ) : search.isError ? (
        <p role="alert" className="rounded-2xl bg-blush-100 px-4 py-3 text-sm text-rose-700">
          {describeError(search.error, t)}
        </p>
      ) : search.data && search.data.length === 0 ? (
        <p className="px-1 text-sm text-ink-500">{t("song.noResults")}</p>
      ) : (
        <ul className="space-y-3">
          {search.data?.map((song) => (
            <SongRow key={song.externalId} song={song} onSelect={onSelect} />
          ))}
        </ul>
      )}
    </div>
  );
}

export { SongPicker };
