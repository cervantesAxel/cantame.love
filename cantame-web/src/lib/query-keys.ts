export const queryKeys = {
  me: ["me"] as const,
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
  songs: {
    search: (term: string) => ["songs", "search", term] as const,
    preview: (externalId: string) => ["songs", "preview", externalId] as const,
  },
};
