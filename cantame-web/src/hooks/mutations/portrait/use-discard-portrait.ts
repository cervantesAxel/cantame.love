import { useMutation, useQueryClient } from "@tanstack/react-query";
import discardPortrait from "@/fetchers/portrait/discard-portrait";
import { queryKeys } from "@/lib/query-keys";

function useDiscardPortrait(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => discardPortrait(slug),
    // Only the list: the page of this slug is left behind by whoever discards, and asking for it again would be a 404
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.portraits.mine }),
  });
}

export default useDiscardPortrait;
