import { useQuery } from "@tanstack/react-query";
import getMySerenade from "@/fetchers/serenade/get-my-serenade";
import { queryKeys } from "@/lib/query-keys";

function useMySerenade({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({ queryKey: queryKeys.serenade.mine, queryFn: getMySerenade, enabled });
}

export default useMySerenade;
