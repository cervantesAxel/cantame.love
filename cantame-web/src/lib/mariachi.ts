import type { Look, PortraitAuthor, PortraitVisibility } from "@/types/portrait";

/** The places of the figure, in the order the API names them */
export const LOOK_SLOTS = ["headAccessory", "shirt", "outerwear", "bottom", "shoes", "bodyAccessory", "tone"] as const;
export type LookSlot = (typeof LOOK_SLOTS)[number];

/**
 * The figure that stands in when there is nothing to show yet or the owner has not let you see it: plain and happy.
 * It is made only of items every figure can wear, so it can never fail to draw.
 */
export const GENERIC_LOOK: Look = {
  headAccessory: null,
  shirt: "shirt.tee-white",
  outerwear: null,
  bottom: "bottom.jeans",
  shoes: "shoes.sneakers",
  bodyAccessory: null,
  tone: "tone.medium",
};

/** What a place wears when the id it was given cannot be drawn (a newer rules engine than this front end) */
const PLAIN: Pick<Look, "shirt" | "bottom" | "shoes" | "tone"> = {
  shirt: GENERIC_LOOK.shirt,
  bottom: GENERIC_LOOK.bottom,
  shoes: GENERIC_LOOK.shoes,
  tone: GENERIC_LOOK.tone,
};

/**
 * A look that can always be drawn: an id that is not known is dropped, and the places that must always be filled
 * fall back to plain clothes.
 */
export function drawableLook(look: Look, canDraw: (id: string) => boolean): Look {
  const keep = (id: string | null) => (id && canDraw(id) ? id : null);
  return {
    headAccessory: keep(look.headAccessory),
    outerwear: keep(look.outerwear),
    bodyAccessory: keep(look.bodyAccessory),
    shirt: keep(look.shirt) ?? PLAIN.shirt,
    bottom: keep(look.bottom) ?? PLAIN.bottom,
    shoes: keep(look.shoes) ?? PLAIN.shoes,
    tone: keep(look.tone) ?? PLAIN.tone,
  };
}

export function sameLook(a: Look | null, b: Look | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return LOOK_SLOTS.every((slot) => a[slot] === b[slot]);
}

/*
 * The limits of the API, so the screens can say them before the API has to refuse. The API is the one that enforces
 * them (PortraitLimits and the triggers of the migration): keep these in step.
 */
/** Mariachis that are not finished: the one being built and the one already created count the same */
export const ACTIVE_PORTRAITS_LIMIT = 1;
export const OWN_SONGS_LIMIT = 5;
/** Songs of their own a person needs to create (seal) a mariachi */
export const MIN_OWN_SONGS = 1;
export const SONGS_PER_DEVICE_LIMIT = 3;

/** Whether visitors of the link may read a side of the portrait */
export function visibilityShows(visibility: PortraitVisibility, side: PortraitAuthor): boolean {
  return visibility === "BOTH" || visibility === side;
}

/**
 * The same four choices as two switches, one per figure: "Se ve en tu enlace" on each. The API keeps one value for
 * both, so this turns one switch into the new value of the pair.
 */
export function withSideVisible(visibility: PortraitVisibility, side: PortraitAuthor, visible: boolean): PortraitVisibility {
  const self = side === "SELF" ? visible : visibilityShows(visibility, "SELF");
  const others = side === "OTHERS" ? visible : visibilityShows(visibility, "OTHERS");
  if (self && others) return "BOTH";
  if (self) return "SELF";
  if (others) return "OTHERS";
  return "NONE";
}

/** What the card of an open mariachi tells the owner to do next */
export type NextStep = { key: "first" } | { key: "create" } | { key: "ask" } | { key: "compare" };

/**
 * A draft is for picking songs and then creating it: the first song, then the creation (one is enough, the rest are
 * optional). Once created its songs are sealed, so what is left is to get songs from others and then compare.
 */
export function nextStep(ownSongs: number, othersSongs: number, created: boolean): NextStep {
  if (!created) return ownSongs === 0 ? { key: "first" } : { key: "create" };
  return othersSongs === 0 ? { key: "ask" } : { key: "compare" };
}
