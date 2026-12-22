import { apiGet } from "@/lib/api-client";
import type { Season } from "@/types/season";

/** The season in progress, or the next one to start. null when there is none. */
async function getCurrentSeason(): Promise<Season | null> {
  return apiGet<Season | null>("/seasons/current");
}

export default getCurrentSeason;
