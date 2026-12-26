import { useMutation, useQueryClient } from "@tanstack/react-query";
import createPortrait from "@/fetchers/portrait/create-portrait";
import { queryKeys } from "@/lib/query-keys";

function useCreatePortrait() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPortrait,
    onSuccess: (portrait) => {
      // The page of the new portrait opens already filled
      queryClient.setQueryData(queryKeys.portraits.detail(portrait.slug), portrait);
      void queryClient.invalidateQueries({ queryKey: queryKeys.portraits.mine });
    },
  });
}

export default useCreatePortrait;
