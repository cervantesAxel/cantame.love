import { QueryClient } from "@tanstack/react-query";
import { onSessionLost } from "@/lib/api-client";
import { isHttpError } from "@/lib/http-error";
import { queryKeys } from "@/lib/query-keys";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // A 4xx will not change by asking again; only network trouble and 5xx are worth a retry
      retry: (failureCount, error) => !(isHttpError(error) && error.status < 500) && failureCount < 2,
    },
  },
});

// A request that could not renew the session tells the app nobody is logged in any more.
// Protected pages notice it and send the person to the login; public pages simply carry on.
onSessionLost(() => {
  queryClient.setQueryData(queryKeys.me, null);
});

export default queryClient;
