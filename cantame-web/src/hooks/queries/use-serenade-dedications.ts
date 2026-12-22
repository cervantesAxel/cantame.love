import { useInfiniteQuery } from "@tanstack/react-query";
import getSerenadeDedications from "@/fetchers/dedication/get-serenade-dedications";
import { nextCursor } from "@/lib/cursor-pages";
import { queryKeys } from "@/lib/query-keys";

function useSerenadeDedications(slug: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: queryKeys.dedications.bySerenade(slug),
    queryFn: ({ pageParam, signal }) => getSerenadeDedications({ slug, after: pageParam, signal }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: nextCursor,
    enabled,
  });
}

export default useSerenadeDedications;
