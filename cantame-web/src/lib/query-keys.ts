export const queryKeys = {
  me: ["me"] as const,
  // Apart from "me": invalidating the profile must not reread the settings, nor the other way around
  preferences: ["preferences"] as const,
  season: { current: ["season", "current"] as const },
  serenade: {
    mine: ["serenade", "mine"] as const,
    history: (page: number) => ["serenade", "history", page] as const,
    public: (slug: string) => ["serenade", "public", slug] as const,
  },
  dedications: {
    mine: ["dedications", "mine"] as const,
    bySerenade: (slug: string) => ["dedications", "serenade", slug] as const,
  },
  portraits: {
    all: ["portraits"] as const,
    mine: ["portraits", "mine"] as const,
    detail: (slug: string) => ["portraits", "detail", slug] as const,
    songs: (slug: string, side: "SELF" | "OTHERS") => ["portraits", "songs", slug, side] as const,
    public: (slug: string) => ["portraits", "public", slug] as const,
  },
  songs: {
    search: (term: string) => ["songs", "search", term] as const,
    preview: (externalId: string) => ["songs", "preview", externalId] as const,
  },
};
