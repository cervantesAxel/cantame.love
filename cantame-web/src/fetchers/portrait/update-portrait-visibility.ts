import { apiPatch } from "@/lib/api-client";
import type { Portrait, PortraitVisibility } from "@/types/portrait";

type Params = { slug: string; visibility: PortraitVisibility };

/** What visitors of the link may read. It can change at any time, even after archiving. */
async function updatePortraitVisibility({ slug, visibility }: Params): Promise<Portrait> {
  return apiPatch<Portrait>(`/portraits/me/${encodeURIComponent(slug)}/visibility`, { visibility });
}

export default updatePortraitVisibility;
