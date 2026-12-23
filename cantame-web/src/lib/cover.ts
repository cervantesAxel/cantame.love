import { hashString } from "./seeded";

/** The illustrations used when a song has no real cover, in the order of the design */
export const COVER_VARIANTS = ["sunset", "road", "cup", "moon", "heart", "target", "arch"] as const;
export type CoverVariant = (typeof COVER_VARIANTS)[number];

export function coverVariant(seed: string): CoverVariant {
  return COVER_VARIANTS[hashString(seed) % COVER_VARIANTS.length]!;
}
