import type { QueryClient } from "@tanstack/react-query";
import { meQueryOptions } from "@/hooks/queries/me-query";
import type { User } from "@/types/user";

/**
 * Who is logged in, for pages anybody can see (the landing, the login).
 * If the API cannot answer, those pages still have to render: no answer counts as "nobody".
 */
export async function loadUserOrNull(queryClient: QueryClient): Promise<User | null> {
  try {
    return await queryClient.ensureQueryData(meQueryOptions());
  } catch {
    return null;
  }
}
