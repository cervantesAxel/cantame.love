import { useInfiniteQuery } from "@tanstack/react-query";
import getMyPortraits from "@/fetchers/portrait/get-my-portraits";
import { queryKeys } from "@/lib/query-keys";

function useMyPortraits() {
  return useInfiniteQuery({
    queryKey: queryKeys.portraits.mine,
    queryFn: ({ pageParam, signal }) => getMyPortraits({ page: pageParam, signal }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.pagination.hasNextPage ? last.pagination.page + 1 : undefined),
  });
}

export default useMyPortraits;
