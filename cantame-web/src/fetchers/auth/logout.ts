import { apiPost } from "@/lib/api-client";

async function logout(): Promise<void> {
  await apiPost<void>("/auth/logout");
}

export default logout;
