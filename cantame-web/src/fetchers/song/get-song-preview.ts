import { apiGet } from "@/lib/api-client";
import type { SongPreview } from "@/types/song";

async function getSongPreview(externalId: string): Promise<SongPreview> {
  return apiGet<SongPreview>(`/songs/${encodeURIComponent(externalId)}/preview`);
}

export default getSongPreview;
