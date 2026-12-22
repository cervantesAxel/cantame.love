import { useInfiniteQuery } from "@tanstack/react-query";
import getMyDedications from "@/fetchers/dedication/get-my-dedications";
import { nextCursor } from "@/lib/cursor-pages";
import { queryKeys } from "@/lib/query-keys";

function useMyDedications(enabled: boolean) {
  return useInfiniteQuery({
    queryKey: queryKeys.dedications.mine,
    queryFn: ({ pageParam, signal }) => getMyDedications({ after: pageParam, signal }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: nextCursor,
    enabled,
  });
}

export default useMyDedications;
