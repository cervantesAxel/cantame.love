import type { Look } from "@/types/portrait";

/** Two examples, not anybody's data: one dressed by its owner, one by the people around */
export const BUILT_BY_ME: Look = {
  headAccessory: "head_accessory.sombrero",
  shirt: "shirt.western",
  outerwear: "outerwear.charro-jacket",
  bottom: "bottom.charro-pants",
  shoes: "shoes.boots",
  bodyAccessory: "body_accessory.guitar",
  tone: "tone.medium",
};

export const THOUGHT_BY_OTHERS: Look = {
  headAccessory: "head_accessory.sunglasses",
  shirt: "shirt.sparkle",
  outerwear: "outerwear.bomber",
  bottom: "bottom.joggers",
  shoes: "shoes.platform",
  bodyAccessory: "body_accessory.chain",
  tone: "tone.medium",
};

/** A third, rocker, so the band that plays on the owner's page has three different ways of dressing */
export const EXAMPLE_ROCKER: Look = {
  headAccessory: null,
  shirt: "shirt.band-tee",
  outerwear: "outerwear.leather-black",
  bottom: "bottom.ripped-jeans",
  shoes: "shoes.boots",
  bodyAccessory: "body_accessory.belt-buckle",
  tone: "tone.dark",
};

/** The band on stage: the rocker, the charro with his guitar in the middle, and the one that dances disco */
export const EXAMPLE_BAND: readonly [Look, Look, Look] = [EXAMPLE_ROCKER, BUILT_BY_ME, THOUGHT_BY_OTHERS];
