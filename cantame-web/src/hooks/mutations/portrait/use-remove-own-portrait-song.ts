import { useMutation, useQueryClient } from "@tanstack/react-query";
import removeOwnPortraitSong from "@/fetchers/portrait/remove-own-portrait-song";
import { queryKeys } from "@/lib/query-keys";

function useRemoveOwnPortraitSong(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (songId: string) => removeOwnPortraitSong({ slug, songId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.portraits.detail(slug) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.portraits.songs(slug, "SELF") });
      void queryClient.invalidateQueries({ queryKey: queryKeys.portraits.mine });
    },
  });
}

export default useRemoveOwnPortraitSong;
