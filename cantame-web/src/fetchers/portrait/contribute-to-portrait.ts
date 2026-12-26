import { apiPost } from "@/lib/api-client";
import type { PublicPortrait } from "@/types/portrait";

type Params = { slug: string; externalId: string };

/** A visitor's song. The server tells devices apart with a cookie that the client never reads. */
async function contributeToPortrait({ slug, externalId }: Params): Promise<PublicPortrait> {
  return apiPost<PublicPortrait>(`/portraits/${encodeURIComponent(slug)}/songs`, { externalId });
}

export default contributeToPortrait;
