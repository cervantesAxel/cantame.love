import type { ItemDrawing } from "./parts";
import { BODY_ACCESSORIES } from "./body-accessories";
import { BOTTOMS } from "./bottoms";
import { HEAD_ACCESSORIES } from "./head-accessories";
import { OUTERWEAR } from "./outerwear";
import { SHIRTS } from "./shirts";
import { SHOES } from "./shoes";
import { TONES } from "./tones";

/**
 * Everything the front can draw, by catalog id. The API decides the figure with the ids of its catalog (V7 migration
 * and the ones after it), so this is the other half of that contract: a test checks that every id of the catalog has
 * a drawing here, and an id that arrives anyway is skipped instead of breaking the page.
 */
export const DRAWINGS: Record<string, ItemDrawing> = {
  ...SHIRTS,
  ...OUTERWEAR,
  ...BOTTOMS,
  ...SHOES,
  ...HEAD_ACCESSORIES,
  ...BODY_ACCESSORIES,
};

/** Every id the front can draw, tones included */
export const DRAWABLE_IDS: ReadonlySet<string> = new Set([...Object.keys(DRAWINGS), ...Object.keys(TONES)]);

export { DEFAULT_SKIN, TONES } from "./tones";
