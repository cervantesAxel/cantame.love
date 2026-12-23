import { useCallback, useEffect, useRef, useState } from "react";
import { NoPreviewError } from "@/lib/no-preview-error";
import { useAudioPlayerStore } from "@/store/audio-player";

export type AudioStatus = "idle" | "loading" | "playing" | "error";

/**
 * Play/pause of a short clip. `resolveUrl` runs on the first play (it may call the API), and only one clip
 * plays at a time across the whole app.
 */
function useAudioPreview(id: string, resolveUrl: () => Promise<string | null>) {
  const [status, setStatus] = useState<AudioStatus>("idle");
  const [error, setError] = useState<unknown>(null);
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mountedRef = useRef(true);
  const resolveRef = useRef(resolveUrl);
  resolveRef.current = resolveUrl;

  const playingId = useAudioPlayerStore((state) => state.playingId);
  const setPlaying = useAudioPlayerStore((state) => state.setPlaying);

  // Another clip took over
  useEffect(() => {
    const audio = audioRef.current;
    if (playingId !== id && audio && !audio.paused) {
      audio.pause();
      setStatus("idle");
    }
  }, [playingId, id]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      audioRef.current?.pause();
      audioRef.current = null;
      if (useAudioPlayerStore.getState().playingId === id) useAudioPlayerStore.getState().setPlaying(null);
    };
  }, [id]);

  const toggle = useCallback(async () => {
    if (status === "loading") return;
    if (status === "playing") {
      audioRef.current?.pause();
      setStatus("idle");
      setPlaying(null);
      return;
    }

    setStatus("loading");
    setError(null);
    try {
      const url = await resolveRef.current();
      if (!url) throw new NoPreviewError();
      if (!mountedRef.current) return;

      const audio = audioRef.current ?? new Audio();
      audioRef.current = audio;
      audio.src = url;
      setProgress(0);
      setElapsed(0);
      audio.ontimeupdate = () => {
        if (!mountedRef.current) return;
        setElapsed(audio.currentTime);
        setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
        setProgress(audio.duration ? audio.currentTime / audio.duration : 0);
      };
      audio.onended = () => {
        setProgress(0);
        setElapsed(0);
        setStatus("idle");
        if (useAudioPlayerStore.getState().playingId === id) setPlaying(null);
      };
      setPlaying(id);
      await audio.play();
      if (mountedRef.current) setStatus("playing");
    } catch (caught) {
      if (!mountedRef.current) return;
      setStatus("error");
      setError(caught);
      if (useAudioPlayerStore.getState().playingId === id) setPlaying(null);
    }
  }, [status, id, setPlaying]);

  return { status, error, toggle, progress, elapsed, duration };
}

export default useAudioPreview;
