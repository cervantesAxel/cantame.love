import { apiGet } from "@/lib/api-client";
import type { PublicSerenade } from "@/types/serenade";

async function getPublicSerenade(slug: string): Promise<PublicSerenade> {
  return apiGet<PublicSerenade>(`/serenades/${encodeURIComponent(slug)}`);
}

export default getPublicSerenade;
