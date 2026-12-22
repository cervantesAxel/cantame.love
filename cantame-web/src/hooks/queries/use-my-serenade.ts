import { useQuery } from "@tanstack/react-query";
import getMySerenade from "@/fetchers/serenade/get-my-serenade";
import { queryKeys } from "@/lib/query-keys";

function useMySerenade() {
  return useQuery({ queryKey: queryKeys.serenade.mine, queryFn: getMySerenade });
}

export default useMySerenade;
