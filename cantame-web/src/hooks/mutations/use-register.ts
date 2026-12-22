import { useMutation, useQueryClient } from "@tanstack/react-query";
import register from "@/fetchers/auth/register";
import { queryKeys } from "@/lib/query-keys";

function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: register,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.me, user);
    },
  });
}

export default useRegister;
