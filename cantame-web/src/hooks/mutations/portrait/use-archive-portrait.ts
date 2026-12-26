import { useMutation, useQueryClient } from "@tanstack/react-query";
import archivePortrait from "@/fetchers/portrait/archive-portrait";
import { queryKeys } from "@/lib/query-keys";

function useArchivePortrait(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => archivePortrait(slug),
    onSuccess: (portrait) => {
      queryClient.setQueryData(queryKeys.portraits.detail(slug), portrait);
      void queryClient.invalidateQueries({ queryKey: queryKeys.portraits.mine });
      void queryClient.invalidateQueries({ queryKey: queryKeys.portraits.public(slug) });
    },
  });
}

export default useArchivePortrait;
