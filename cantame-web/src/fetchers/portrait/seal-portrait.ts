import { apiPost } from "@/lib/api-client";
import type { Portrait } from "@/types/portrait";

/** Irreversible: creates the mariachi, which seals the owner's songs and freezes the look they make */
async function sealPortrait(slug: string): Promise<Portrait> {
  return apiPost<Portrait>(`/portraits/me/${encodeURIComponent(slug)}/seal`);
}

export default sealPortrait;
