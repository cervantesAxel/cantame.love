import { apiGet } from "@/lib/api-client";
import type { PublicPortrait } from "@/types/portrait";

async function getPublicPortrait(slug: string): Promise<PublicPortrait> {
  return apiGet<PublicPortrait>(`/portraits/${encodeURIComponent(slug)}`);
}

export default getPublicPortrait;
