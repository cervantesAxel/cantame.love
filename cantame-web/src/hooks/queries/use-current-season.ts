import { queryOptions, useQuery } from "@tanstack/react-query";
import getCurrentSeason from "@/fetchers/season/get-current-season";
import { queryKeys } from "@/lib/query-keys";

/** Also used to warm the cache before the landing renders: which page it is depends on the season */
export function currentSeasonQueryOptions() {
  return queryOptions({
    queryKey: queryKeys.season.current,
    queryFn: getCurrentSeason,
    staleTime: 60_000,
  });
}

function useCurrentSeason() {
  return useQuery(currentSeasonQueryOptions());
}

export default useCurrentSeason;
