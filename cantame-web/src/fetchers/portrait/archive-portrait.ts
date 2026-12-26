import { apiPost } from "@/lib/api-client";
import type { Portrait } from "@/types/portrait";

/** Irreversible: it freezes the look of each side and the portrait stops receiving songs */
async function archivePortrait(slug: string): Promise<Portrait> {
  return apiPost<Portrait>(`/portraits/me/${encodeURIComponent(slug)}/archive`);
}

export default archivePortrait;
