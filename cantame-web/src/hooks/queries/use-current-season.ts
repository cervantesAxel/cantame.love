import { useQuery } from "@tanstack/react-query";
import getCurrentSeason from "@/fetchers/season/get-current-season";
import { queryKeys } from "@/lib/query-keys";

function useCurrentSeason() {
  return useQuery({
    queryKey: queryKeys.season.current,
    queryFn: getCurrentSeason,
    staleTime: 60_000,
  });
}

export default useCurrentSeason;
