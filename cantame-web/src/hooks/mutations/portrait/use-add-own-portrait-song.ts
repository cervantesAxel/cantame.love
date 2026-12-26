import { useMutation, useQueryClient } from "@tanstack/react-query";
import addOwnPortraitSong from "@/fetchers/portrait/add-own-portrait-song";
import { queryKeys } from "@/lib/query-keys";

function useAddOwnPortraitSong(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (externalId: string) => addOwnPortraitSong({ slug, externalId }),
    // The song changes the figure, so the portrait is read again: the rules decide, not the client
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.portraits.detail(slug) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.portraits.songs(slug, "SELF") });
      void queryClient.invalidateQueries({ queryKey: queryKeys.portraits.mine });
    },
  });
}

export default useAddOwnPortraitSong;
