export type SongProvider = "SPOTIFY" | "ITUNES";

/** One result of the catalog search. previewUrl is a ~30 s clip and can be missing */
export type SongSearchResult = {
  provider: SongProvider;
  externalId: string;
  title: string;
  artist: string;
  artworkUrl: string | null;
  previewUrl: string | null;
};

export type SongPreview = {
  externalId: string;
  previewUrl: string | null;
};
