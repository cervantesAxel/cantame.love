import { useInfiniteQuery } from "@tanstack/react-query";
import getPortraitSongs from "@/fetchers/portrait/get-portrait-songs";
import { nextCursor } from "@/lib/cursor-pages";
import { queryKeys } from "@/lib/query-keys";
import type { PortraitAuthor } from "@/types/portrait";

function usePortraitSongs(slug: string, side: PortraitAuthor) {
  return useInfiniteQuery({
    queryKey: queryKeys.portraits.songs(slug, side),
    queryFn: ({ pageParam, signal }) => getPortraitSongs({ slug, side, after: pageParam, signal }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: nextCursor,
  });
}

export default usePortraitSongs;
