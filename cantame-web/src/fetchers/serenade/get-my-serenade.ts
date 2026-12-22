import { apiGet } from "@/lib/api-client";
import type { Serenade } from "@/types/serenade";

/** null when the person has not created their serenade for the current season yet */
async function getMySerenade(): Promise<Serenade | null> {
  return apiGet<Serenade | null>("/serenades/me");
}

export default getMySerenade;
