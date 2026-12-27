import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import getSongPreview from "@/fetchers/song/get-song-preview";
import { queryKeys } from "@/lib/query-keys";
import { useAudioPlayerStore } from "@/store/audio-player";

/**
 * The id the queue puts in the shared "who is playing" store. It is not the song's own id, so a card's button
 * that takes over is always a different id and ends the queue, and a card can still tell its song is the one sounding.
 */
export const queueId = (externalId: string) => `queue:${externalId}`;

/**
 * "Escuchar todas": plays the clip of each song in order, one after the other, and moves on when one fails or has
 * no clip. It ends at the last song, when it is stopped, or when the person presses play on a card. It plays through
 * its own audio so the cards keep their own players.
 */
function useListenAll(songs: { externalId: string }[]) {
  const queryClient = useQueryClient();
  const [index, setIndex] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  /** What the queue itself last wrote in the store, to tell its own writes from a card taking over */
  const ownRef = useRef<string | null>(null);
  // The songs change identity on every render and more of them load while it plays: read the latest through a ref
  const songsRef = useRef(songs);
  songsRef.current = songs;
  const playingId = useAudioPlayerStore((state) => state.playingId);

  const start = useCallback(() => {
    const first = songsRef.current[0];
    if (!first) return;
    // Taking the store first stops whatever else was sounding (the cards pause when the id is not theirs)
    ownRef.current = queueId(first.externalId);
    useAudioPlayerStore.getState().setPlaying(ownRef.current);
    setIndex(0);
  }, []);

  const stop = useCallback(() => {
    audioRef.current?.pause();
    setIndex(null);
  }, []);

  // A card's own button took over: the queue is over, and that card keeps playing
  useEffect(() => {
    if (index !== null && playingId !== null && playingId !== ownRef.current) {
      audioRef.current?.pause();
      ownRef.current = null;
      setIndex(null);
    }
  }, [playingId, index]);

  // The queue ended: give the store back
  useEffect(() => {
    if (index === null && ownRef.current) {
      if (useAudioPlayerStore.getState().playingId === ownRef.current) useAudioPlayerStore.getState().setPlaying(null);
      ownRef.current = null;
    }
  }, [index]);

  useEffect(() => {
    if (index === null) return;
    const song = songsRef.current[index];
    if (!song) {
      setIndex(null);
      return;
    }
    let cancelled = false;
    const advance = () => setIndex((current) => (current !== null && current + 1 < songsRef.current.length ? current + 1 : null));

    ownRef.current = queueId(song.externalId);
    useAudioPlayerStore.getState().setPlaying(ownRef.current);

    void (async () => {
      try {
        const preview = await queryClient.fetchQuery({
          queryKey: queryKeys.songs.preview(song.externalId),
          queryFn: () => getSongPreview(song.externalId),
          staleTime: 5 * 60_000,
        });
        if (cancelled) return;
        if (!preview.previewUrl) throw new Error("no preview");
        const audio = audioRef.current ?? new Audio();
        audioRef.current = audio;
        audio.src = preview.previewUrl;
        audio.onended = () => {
          if (!cancelled) advance();
        };
        await audio.play();
      } catch {
        // A song that fails or has no clip is skipped, not the end of the queue
        if (!cancelled) advance();
      }
    })();

    return () => {
      cancelled = true;
      if (audioRef.current) audioRef.current.onended = null;
    };
  }, [index, queryClient]);

  // Leaving the page silences it
  useEffect(
    () => () => {
      audioRef.current?.pause();
      audioRef.current = null;
      if (ownRef.current && useAudioPlayerStore.getState().playingId === ownRef.current) useAudioPlayerStore.getState().setPlaying(null);
    },
    [],
  );

  return { listening: index !== null, current: index === null ? null : index + 1, total: songs.length, start, stop };
}

export default useListenAll;
