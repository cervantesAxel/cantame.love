import { useMutation, useQueryClient } from "@tanstack/react-query";
import sealPortrait from "@/fetchers/portrait/seal-portrait";
import { queryKeys } from "@/lib/query-keys";

function useSealPortrait(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => sealPortrait(slug),
    onSuccess: (portrait) => {
      // The page turns from the creation screen into the editor with what the API says, without asking again
      queryClient.setQueryData(queryKeys.portraits.detail(slug), portrait);
      void queryClient.invalidateQueries({ queryKey: queryKeys.portraits.mine });
      void queryClient.invalidateQueries({ queryKey: queryKeys.portraits.public(slug) });
    },
  });
}

export default useSealPortrait;
