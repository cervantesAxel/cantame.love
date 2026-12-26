import { apiPatch } from "@/lib/api-client";
import type { PortraitSong, PortraitSongStatus } from "@/types/portrait";

type Params = { slug: string; songId: string; status: PortraitSongStatus };

/** Only what others sent can be hidden: the owner's own picks cannot */
async function updatePortraitSongVisibility({ slug, songId, status }: Params): Promise<PortraitSong> {
  return apiPatch<PortraitSong>(
    `/portraits/me/${encodeURIComponent(slug)}/songs/${encodeURIComponent(songId)}/visibility`,
    { status },
  );
}

export default updatePortraitSongVisibility;
