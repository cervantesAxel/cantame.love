import type { Season } from "./season";

export type SerenadeStatus = "RECEIVING" | "PREPARING" | "CLOSED";

export type Serenade = {
  id: string;
  slug: string;
  url: string;
  title: string | null;
  description: string | null;
  status: SerenadeStatus;
  season: Season;
  createdAt: string;
  closedAt: string | null;
  /** How many dedications arrived. Only the number: the rest stays sealed until the serenade opens. */
  dedicationCount: number;
  /** A few song covers, only once the serenade has opened and only in the history. Empty everywhere else. */
  covers: string[];
};

export type PublicSerenade = {
  slug: string;
  url: string;
  title: string | null;
  description: string | null;
  status: SerenadeStatus;
  ownerName: string;
  season: Season;
};
