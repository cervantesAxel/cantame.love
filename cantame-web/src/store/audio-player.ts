import { create } from "zustand";

type AudioPlayerState = {
  /** The one preview allowed to be playing: starting another one stops the previous */
  playingId: string | null;
  setPlaying: (id: string | null) => void;
};

export const useAudioPlayerStore = create<AudioPlayerState>((set) => ({
  playingId: null,
  setPlaying: (playingId) => set({ playingId }),
}));
