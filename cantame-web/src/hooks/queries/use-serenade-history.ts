import { keepPreviousData, useQuery } from "@tanstack/react-query";
import getSerenadeHistory from "@/fetchers/serenade/get-serenade-history";
import { queryKeys } from "@/lib/query-keys";

function useSerenadeHistory(page: number) {
  return useQuery({
    queryKey: queryKeys.serenade.history(page),
    queryFn: ({ signal }) => getSerenadeHistory({ page, signal }),
    placeholderData: keepPreviousData,
  });
}

export default useSerenadeHistory;
