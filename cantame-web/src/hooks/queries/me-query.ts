import { queryOptions } from "@tanstack/react-query";
import getMe from "@/fetchers/user/get-me";
import { isUnauthorized } from "@/lib/http-error";
import { queryKeys } from "@/lib/query-keys";

/** null means "nobody is logged in": a 401 here is an answer, not a failure */
export function meQueryOptions() {
  return queryOptions({
    queryKey: queryKeys.me,
    queryFn: async () => {
      try {
        return await getMe();
      } catch (error) {
        if (isUnauthorized(error)) return null;
        throw error;
      }
    },
    staleTime: 5 * 60_000,
    retry: false,
  });
}
