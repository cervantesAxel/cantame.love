export type Season = {
  seasonId: string;
  slug: string;
  startsAt: string;
  receivingEndsAt: string;
  opensAt: string;
};

/** upcoming: not started. receiving: dedications open. preparing: closed, waiting to open. opened: serenades are open */
export type SeasonPhase = "upcoming" | "receiving" | "preparing" | "opened";
