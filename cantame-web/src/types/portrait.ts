import type { DedicationSong } from "./dedication";

/**
 * DRAFT: being built by its owner, private, no public link yet. ACTIVE: created; the owner's songs are sealed and
 * others can send theirs. ARCHIVED: closed for good. It only moves forward.
 */
export type PortraitStatus = "DRAFT" | "ACTIVE" | "ARCHIVED";

/** What a visitor of the public link may read. Private until the owner decides otherwise. */
export type PortraitVisibility = "NONE" | "SELF" | "OTHERS" | "BOTH";

/** SELF: what the owner built for themselves. OTHERS: what people think of them. */
export type PortraitAuthor = "SELF" | "OTHERS";

export type PortraitSongStatus = "VISIBLE" | "HIDDEN";

/** Catalog ids, which the front end uses to find each drawing. null = an optional slot left empty. */
export type Look = {
  headAccessory: string | null;
  shirt: string | null;
  outerwear: string | null;
  bottom: string | null;
  shoes: string | null;
  bodyAccessory: string | null;
  tone: string | null;
};

/** A look with the version of the rules that decided it */
export type LookSnapshot = { look: Look; engineVersion: number };

/** One side as its owner sees it. `look` is what to draw: the frozen one if there is one, otherwise today's. */
export type PortraitSideDetail = {
  look: Look | null;
  songCount: number;
  /** null until the side is frozen: the owner's from the moment the portrait is created, the other's once archived */
  stored: LookSnapshot | null;
  /** null when the side has no songs */
  current: LookSnapshot | null;
};

/** The owner's view: always both sides, whatever the visibility says */
export type Portrait = {
  id: string;
  slug: string;
  url: string;
  status: PortraitStatus;
  visibility: PortraitVisibility;
  createdAt: string;
  /** When it was created (its songs sealed); null while it is a draft */
  sealedAt: string | null;
  archivedAt: string | null;
  self: PortraitSideDetail;
  others: PortraitSideDetail;
};

/** A row of the owner's list: no looks */
export type PortraitSummary = {
  id: string;
  slug: string;
  url: string;
  status: PortraitStatus;
  visibility: PortraitVisibility;
  createdAt: string;
  sealedAt: string | null;
  archivedAt: string | null;
  selfSongCount: number;
  othersSongCount: number;
};

export type PublicPortraitSide = { look: Look | null; songCount: number };

/** What a visitor gets: a side the owner does not allow is null as a whole */
export type PublicPortrait = {
  slug: string;
  ownerName: string;
  status: PortraitStatus;
  acceptsSongs: boolean;
  youContributed: boolean;
  self: PublicPortraitSide | null;
  others: PublicPortraitSide | null;
};

/** Nothing here says who sent a song: contributors are anonymous */
export type PortraitSong = {
  id: string;
  song: DedicationSong;
  status: PortraitSongStatus;
  createdAt: string;
};
