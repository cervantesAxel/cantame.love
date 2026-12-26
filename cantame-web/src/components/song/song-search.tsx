import { Search } from "lucide-react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { SEARCH_MIN_LENGTH } from "@/fetchers/song/search-songs";
import useSearchSongs from "@/hooks/queries/use-search-songs";
import useDebouncedValue from "@/hooks/use-debounced-value";
import { describeError } from "@/lib/error-message";
import type { SongSearchResult } from "@/types/song";
import { SongRow } from "./song-row";

type SongSearchProps = {
  onSelect: (song: SongSearchResult) => void;
  /** externalIds that are already taken: they show as such and cannot be picked again */
  taken?: ReadonlySet<string>;
  /** The id being sent right now, so its button says so and nothing else can be picked meanwhile */
  busyId?: string | null;
  /** Nothing can be picked (a limit was reached): the results still show, so the person can listen */
  disabled?: boolean;
  actionLabel?: string;
  takenLabel?: string;
  /** Empty the box once a song is picked, ready for the next one. The focus comes back to it. */
  clearOnSelect?: boolean;
};

const SEARCH_DELAY_MS = 350;

/** The search of the catalog: a box and the songs it finds. What to do with a song is the caller's business. */
function SongSearch({ onSelect, taken, busyId = null, disabled = false, actionLabel, takenLabel, clearOnSelect = false }: SongSearchProps) {
  const { t } = useTranslation();
  const [term, setTerm] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const debounced = useDebouncedValue(term, SEARCH_DELAY_MS);
  const search = useSearchSongs(debounced);

  const typedEnough = term.trim().length >= SEARCH_MIN_LENGTH;
  const waiting = typedEnough && (term !== debounced || (search.isFetching && !search.data));

  function select(song: SongSearchResult) {
    onSelect(song);
    if (clearOnSelect) {
      setTerm("");
      input.current?.focus();
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-soft" />
        <Input
          ref={input}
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
        <p className="px-1 text-sm text-ink-soft">{t("song.searchHint")}</p>
      ) : waiting ? (
        <div className="space-y-3" aria-busy>
          {[0, 1, 2].map((row) => (
            <Skeleton key={row} className="h-[74px] rounded-2xl" />
          ))}
        </div>
      ) : search.isError ? (
        <p role="alert" className="rounded-2xl bg-blush px-4 py-3 text-sm text-rose">
          {describeError(search.error, t)}
        </p>
      ) : search.data && search.data.length === 0 ? (
        <p className="px-1 text-sm text-ink-soft">{t("song.noResults")}</p>
      ) : (
        <ul className="space-y-3">
          {search.data?.map((song) => {
            const isTaken = taken?.has(song.externalId) ?? false;
            return (
              <SongRow
                key={song.externalId}
                song={song}
                selected={isTaken}
                onSelect={select}
                actionLabel={actionLabel}
                selectedLabel={takenLabel}
                disabled={disabled || isTaken || busyId !== null}
                busy={busyId === song.externalId}
              />
            );
          })}
        </ul>
      )}
    </div>
  );
}

export { SongSearch };
