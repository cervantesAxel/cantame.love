import type { Look } from "@/types/portrait";

/**
 * How a mariachi dances, read from what it wears. The API only sends the clothes, and the clothes already carry the
 * styles that chose them (a sombrero is regional, a leather jacket is rock), so the dance needs nothing else and
 * stays in step with any look, old or new.
 */
export type Dance = "sway" | "guitar" | "regional" | "disco" | "rock" | "urban" | "dj";

type Votes = Partial<Record<Exclude<Dance, "sway">, number>>;

/* What each piece says. A piece not here says nothing: the plain ones (tee, jeans, sneakers) never decide a dance. */
const SAYS: Record<string, Votes> = {
  "body_accessory.guitar": { guitar: 10 },
  "head_accessory.sombrero": { regional: 3 },
  "outerwear.charro-jacket": { regional: 3 },
  "bottom.charro-pants": { regional: 2 },
  "shirt.western": { regional: 1 },
  "head_accessory.headphones": { dj: 3 },
  "shirt.sparkle": { disco: 3 },
  "shoes.platform": { disco: 2 },
  "outerwear.blazer": { disco: 1 },
  "outerwear.leather-black": { rock: 3 },
  "shirt.band-tee": { rock: 2 },
  "bottom.ripped-jeans": { rock: 1 },
  "shoes.boots": { rock: 1 },
  "head_accessory.cap": { urban: 2 },
  "body_accessory.chain": { urban: 2 },
  "bottom.joggers": { urban: 2 },
  "outerwear.bomber": { urban: 1 },
  "shirt.hoodie": { urban: 1 },
  "head_accessory.sunglasses": { urban: 1, disco: 1 },
};

/* When two dances tie, the one earlier in this list wins, so the same look always dances the same */
const ORDER: Exclude<Dance, "sway">[] = ["guitar", "regional", "dj", "disco", "rock", "urban"];

/** The dance that suits a look: the one its pieces vote for the most, or a plain sway when none says anything */
export function danceOf(look: Look): Dance {
  const totals: Votes = {};
  for (const id of [look.headAccessory, look.shirt, look.outerwear, look.bottom, look.shoes, look.bodyAccessory]) {
    for (const [dance, points] of Object.entries(SAYS[id ?? ""] ?? {})) {
      const key = dance as keyof Votes;
      totals[key] = (totals[key] ?? 0) + points;
    }
  }
  let best: Dance = "sway";
  let bestPoints = 0;
  for (const dance of ORDER) {
    const points = totals[dance] ?? 0;
    if (points > bestPoints) {
      best = dance;
      bestPoints = points;
    }
  }
  return best;
}
