import { apiDelete } from "@/lib/api-client";

type Params = { slug: string; songId: string };

async function removeOwnPortraitSong({ slug, songId }: Params): Promise<void> {
  return apiDelete(`/portraits/me/${encodeURIComponent(slug)}/songs/${encodeURIComponent(songId)}`);
}

export default removeOwnPortraitSong;
