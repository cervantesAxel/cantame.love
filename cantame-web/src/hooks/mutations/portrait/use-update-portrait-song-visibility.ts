import { useMutation, useQueryClient } from "@tanstack/react-query";
import updatePortraitSongVisibility from "@/fetchers/portrait/update-portrait-song-visibility";
import { queryKeys } from "@/lib/query-keys";
import type { PortraitSongStatus } from "@/types/portrait";

/** Hiding what others sent also moves their figure, so both the list and the portrait are read again */
function useUpdatePortraitSongVisibility(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ songId, status }: { songId: string; status: PortraitSongStatus }) =>
      updatePortraitSongVisibility({ slug, songId, status }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.portraits.detail(slug) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.portraits.songs(slug, "OTHERS") });
      void queryClient.invalidateQueries({ queryKey: queryKeys.portraits.mine });
    },
  });
}

export default useUpdatePortraitSongVisibility;
