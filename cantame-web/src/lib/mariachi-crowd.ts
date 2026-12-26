import type { Look } from "@/types/portrait";
import { seededRandom } from "./seeded";

/* The part of an id before the dot says which place it dresses; the field is where the API puts that place */
const FIELD = {
  shirt: "shirt",
  outerwear: "outerwear",
  bottom: "bottom",
  shoes: "shoes",
  tone: "tone",
  head_accessory: "headAccessory",
  body_accessory: "bodyAccessory",
} as const;

type Place = keyof typeof FIELD;
const REQUIRED: Place[] = ["shirt", "bottom", "shoes", "tone"];
const EXTRAS: Place[] = ["head_accessory", "outerwear", "body_accessory"];
/* How likely each extra is, for a figure that had none it would still get one */
const EXTRA_CHANCE = 0.5;

function poolsOf(ids: Iterable<string>): Record<Place, string[]> {
  const pools = Object.fromEntries((Object.keys(FIELD) as Place[]).map((place) => [place, [] as string[]])) as Record<Place, string[]>;
  for (const id of ids) {
    const place = id.split(".")[0] as Place;
    if (place in pools) pools[place].push(id);
  }
  // A fixed order, so the same seed gives the same crowd whatever order the ids came in
  for (const place of Object.keys(pools) as Place[]) pools[place].sort();
  return pools;
}

/**
 * Made-up mariachis to fill an invitation without showing the owner's: the same seed always gives the same crowd, and
 * another seed gives another. The figures of one crowd do not repeat a shirt or a skin tone while there are others to
 * pick, and each wears at least one extra so none looks bare.
 */
export function crowdLooks(seed: string, count: number, drawableIds: Iterable<string>): Look[] {
  const pools = poolsOf(drawableIds);
  const random = seededRandom(`crowd:${seed}`);
  const pick = <T>(items: T[]): T => items[Math.floor(random() * items.length)]!;

  // Taking from a shuffled bag spreads the choices; the bag is refilled when it runs out
  const bags = new Map<Place, string[]>();
  function draw(place: Place): string | null {
    const pool = pools[place];
    if (pool.length === 0) return null;
    let bag = bags.get(place) ?? [];
    if (bag.length === 0) {
      bag = [...pool];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [bag[i], bag[j]] = [bag[j]!, bag[i]!];
      }
    }
    const id = bag.pop() ?? null;
    bags.set(place, bag);
    return id;
  }

  return Array.from({ length: count }, () => {
    const look: Record<string, string | null> = {};
    for (const place of Object.keys(FIELD) as Place[]) look[FIELD[place]] = null;
    for (const place of REQUIRED) look[FIELD[place]] = draw(place);
    const wanted = EXTRAS.filter(() => random() < EXTRA_CHANCE);
    if (wanted.length === 0) wanted.push(pick(EXTRAS));
    for (const place of wanted) look[FIELD[place]] = draw(place);
    return look as unknown as Look;
  });
}
