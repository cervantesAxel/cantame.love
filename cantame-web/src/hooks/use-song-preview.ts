import { useQueryClient } from "@tanstack/react-query";
import getSongPreview from "@/fetchers/song/get-song-preview";
import { queryKeys } from "@/lib/query-keys";
import useAudioPreview from "./use-audio-preview";

/**
 * Search results already carry the clip URL; saved dedications do not (the clip URLs expire, so the server
 * never stores them) and ask for a fresh one when the person presses play.
 */
function useSongPreview({ externalId, previewUrl }: { externalId: string; previewUrl?: string | null }) {
  const queryClient = useQueryClient();
  return useAudioPreview(externalId, async () => {
    if (previewUrl) return previewUrl;
    const preview = await queryClient.fetchQuery({
      queryKey: queryKeys.songs.preview(externalId),
      queryFn: () => getSongPreview(externalId),
      staleTime: 5 * 60_000,
    });
    return preview.previewUrl;
  });
}

export default useSongPreview;
