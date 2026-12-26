import { useMutation, useQueryClient } from "@tanstack/react-query";
import updatePortraitVisibility from "@/fetchers/portrait/update-portrait-visibility";
import { queryKeys } from "@/lib/query-keys";
import type { PortraitVisibility } from "@/types/portrait";

function useUpdatePortraitVisibility(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (visibility: PortraitVisibility) => updatePortraitVisibility({ slug, visibility }),
    // The answer is the whole portrait, so there is nothing to read again
    onSuccess: (portrait) => {
      queryClient.setQueryData(queryKeys.portraits.detail(slug), portrait);
      void queryClient.invalidateQueries({ queryKey: queryKeys.portraits.mine });
    },
  });
}

export default useUpdatePortraitVisibility;
