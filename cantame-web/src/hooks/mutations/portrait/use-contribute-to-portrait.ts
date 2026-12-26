import { useMutation, useQueryClient } from "@tanstack/react-query";
import contributeToPortrait from "@/fetchers/portrait/contribute-to-portrait";
import { queryKeys } from "@/lib/query-keys";

function useContributeToPortrait(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (externalId: string) => contributeToPortrait({ slug, externalId }),
    // The answer is what this visitor may read now, with the figure that includes their song
    onSuccess: (portrait) => {
      queryClient.setQueryData(queryKeys.portraits.public(slug), portrait);
    },
  });
}

export default useContributeToPortrait;
