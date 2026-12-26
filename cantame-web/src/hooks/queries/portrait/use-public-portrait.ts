import { useQuery } from "@tanstack/react-query";
import getPublicPortrait from "@/fetchers/portrait/get-public-portrait";
import { queryKeys } from "@/lib/query-keys";

function usePublicPortrait(slug: string) {
  return useQuery({ queryKey: queryKeys.portraits.public(slug), queryFn: () => getPublicPortrait(slug) });
}

export default usePublicPortrait;
