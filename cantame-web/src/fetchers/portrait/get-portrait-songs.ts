import { apiGetCursorPage } from "@/lib/api-client";
import type { PortraitAuthor, PortraitSong } from "@/types/portrait";

export const PORTRAIT_SONGS_PAGE_SIZE = 20;

type Params = { slug: string; side: PortraitAuthor; after?: string; signal?: AbortSignal };

/** The songs of one side of an owned portrait, oldest first */
async function getPortraitSongs({ slug, side, after, signal }: Params) {
  return apiGetCursorPage<PortraitSong>(
    `/portraits/me/${encodeURIComponent(slug)}/songs`,
    { author: side, after, limit: PORTRAIT_SONGS_PAGE_SIZE },
    signal,
  );
}

export default getPortraitSongs;
