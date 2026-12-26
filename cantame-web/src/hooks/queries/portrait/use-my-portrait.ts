import { useQuery } from "@tanstack/react-query";
import getMyPortrait from "@/fetchers/portrait/get-my-portrait";
import { queryKeys } from "@/lib/query-keys";

function useMyPortrait(slug: string) {
  return useQuery({ queryKey: queryKeys.portraits.detail(slug), queryFn: () => getMyPortrait(slug) });
}

export default useMyPortrait;
