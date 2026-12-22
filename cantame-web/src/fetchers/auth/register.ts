import { apiPost } from "@/lib/api-client";
import type { User } from "@/types/user";

export type RegisterRequest = { timezone: string; displayName?: string };

/** Finishes a Google sign-up: the signup cookie set by the API proves who is registering */
async function register(request: RegisterRequest): Promise<User> {
  return apiPost<User>("/auth/register", request);
}

export default register;
