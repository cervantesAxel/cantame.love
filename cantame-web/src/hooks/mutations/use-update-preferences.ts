import { useMutation, useQueryClient } from "@tanstack/react-query";
import updatePreferences from "@/fetchers/user/update-preferences";
import { queryKeys } from "@/lib/query-keys";

function useUpdatePreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updatePreferences,
    // The answer is the whole preferences object, so there is nothing to read again
    onSuccess: (preferences) => queryClient.setQueryData(queryKeys.preferences, preferences),
  });
}

export default useUpdatePreferences;
