import { useQuery } from "@tanstack/react-query";
import getPreferences from "@/fetchers/user/get-preferences";
import { queryKeys } from "@/lib/query-keys";

function usePreferences() {
  return useQuery({ queryKey: queryKeys.preferences, queryFn: getPreferences, staleTime: 5 * 60_000 });
}

export default usePreferences;
