import { useMutation, useQueryClient } from "@tanstack/react-query";
import logout from "@/fetchers/auth/logout";
import { queryKeys } from "@/lib/query-keys";

function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logout,
    // Ending the session locally matters more than the server's answer: drop everything either way
    onSettled: () => {
      queryClient.clear();
      queryClient.setQueryData(queryKeys.me, null);
    },
  });
}

export default useLogout;
