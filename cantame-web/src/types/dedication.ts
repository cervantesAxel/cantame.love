import type { SongProvider } from "./song";

export type DedicationStatus = "VISIBLE" | "HIDDEN";

export type DedicationSong = {
  provider: SongProvider;
  externalId: string;
  title: string;
  artist: string;
  thumbnailUrl: string | null;
};

export type Dedication = {
  id: string;
  song: DedicationSong;
  fromName: string | null;
  message: string | null;
  status: DedicationStatus;
  createdAt: string;
};
