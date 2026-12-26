import { apiPost } from "@/lib/api-client";
import type { PortraitSong } from "@/types/portrait";

type Params = { slug: string; externalId: string };

/** The server resolves title, artist and cover from the catalog: the client only says which song */
async function addOwnPortraitSong({ slug, externalId }: Params): Promise<PortraitSong> {
  return apiPost<PortraitSong>(`/portraits/me/${encodeURIComponent(slug)}/songs`, { externalId });
}

export default addOwnPortraitSong;
