import { useMutation, useQueryClient } from "@tanstack/react-query";
import createSerenade from "@/fetchers/serenade/create-serenade";
import { queryKeys } from "@/lib/query-keys";

function useCreateSerenade() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSerenade,
    onSuccess: (serenade) => {
      queryClient.setQueryData(queryKeys.serenade.mine, serenade);
      void queryClient.invalidateQueries({ queryKey: ["serenade", "history"] });
    },
  });
}

export default useCreateSerenade;
