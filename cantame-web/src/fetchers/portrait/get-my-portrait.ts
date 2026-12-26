import { apiGet } from "@/lib/api-client";
import type { Portrait } from "@/types/portrait";

async function getMyPortrait(slug: string): Promise<Portrait> {
  return apiGet<Portrait>(`/portraits/me/${encodeURIComponent(slug)}`);
}

export default getMyPortrait;
