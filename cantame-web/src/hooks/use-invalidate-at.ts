import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { MAX_TIMEOUT_MS } from "@/lib/time";

/**
 * Refetches the given queries right after an instant, so a page left open flips by itself when a serenade
 * changes phase instead of waiting for a reload. The extra second lets the server agree the time has passed.
 */
function useInvalidateAt(iso: string | null | undefined, keys: ReadonlyArray<readonly unknown[]>) {
  const queryClient = useQueryClient();
  const signature = JSON.stringify(keys);

  useEffect(() => {
    if (!iso) return;
    const delay = Date.parse(iso) - Date.now() + 1000;
    if (delay <= 0 || delay > MAX_TIMEOUT_MS) return;
    const id = setTimeout(() => {
      for (const queryKey of JSON.parse(signature) as unknown[][]) void queryClient.invalidateQueries({ queryKey });
    }, delay);
    return () => clearTimeout(id);
  }, [iso, signature, queryClient]);
}

export default useInvalidateAt;
