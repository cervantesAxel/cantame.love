import { keepPreviousData, useQuery } from "@tanstack/react-query";
import searchSongs, { SEARCH_MIN_LENGTH } from "@/fetchers/song/search-songs";
import { queryKeys } from "@/lib/query-keys";

/** The term is normalized so "Queen" and "queen " share one cache entry (and one call to the catalog) */
export function normalizeTerm(term: string): string {
  return term.trim().toLowerCase();
}

function useSearchSongs(rawTerm: string) {
  const term = normalizeTerm(rawTerm);
  return useQuery({
    queryKey: queryKeys.songs.search(term),
    queryFn: ({ signal }) => searchSongs({ term, signal }),
    enabled: term.length >= SEARCH_MIN_LENGTH,
    staleTime: 10 * 60_000,
    placeholderData: keepPreviousData,
    // A 429 or 503 will not fix itself in a second: let the person retry by typing
    retry: false,
  });
}

export default useSearchSongs;
