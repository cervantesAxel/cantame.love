import { apiGet } from "@/lib/api-client";
import type { SongSearchResult } from "@/types/song";

export const SEARCH_MIN_LENGTH = 2;
export const SEARCH_LIMIT = 6;

async function searchSongs({ term, signal }: { term: string; signal?: AbortSignal }): Promise<SongSearchResult[]> {
  return apiGet<SongSearchResult[]>("/songs/search", { q: term, limit: SEARCH_LIMIT }, signal);
}

export default searchSongs;
