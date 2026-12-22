import { apiPost } from "@/lib/api-client";
import type { Serenade } from "@/types/serenade";

async function createSerenade(): Promise<Serenade> {
  return apiPost<Serenade>("/serenades");
}

export default createSerenade;
