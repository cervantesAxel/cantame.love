import { useQuery } from "@tanstack/react-query";
import getPublicSerenade from "@/fetchers/serenade/get-public-serenade";
import { queryKeys } from "@/lib/query-keys";

function usePublicSerenade(slug: string) {
  return useQuery({
    queryKey: queryKeys.serenade.public(slug),
    queryFn: () => getPublicSerenade(slug),
  });
}

export default usePublicSerenade;
