import { apiGet } from "@/lib/api-client";
import type { User } from "@/types/user";

async function getMe(): Promise<User> {
  return apiGet<User>("/users/me");
}

export default getMe;
