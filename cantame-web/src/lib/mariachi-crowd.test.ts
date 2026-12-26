import { describe, expect, it } from "vitest";
import { DRAWABLE_IDS } from "@/components/mariachi/items";
import { crowdLooks } from "./mariachi-crowd";

const IDS = [...DRAWABLE_IDS];

describe("crowdLooks", () => {
  it("is the same crowd for the same seed, and another for another seed", () => {
    expect(crowdLooks("a", 3, IDS)).toEqual(crowdLooks("a", 3, IDS));
    expect(crowdLooks("a", 3, IDS)).not.toEqual(crowdLooks("b", 3, IDS));
  });

  it("does not depend on the order the ids arrive in", () => {
    expect(crowdLooks("a", 3, [...IDS].reverse())).toEqual(crowdLooks("a", 3, IDS));
  });

  it("only uses what the front can draw, in the right place", () => {
    for (const seed of ["a", "b", "c", "d", "e"]) {
      for (const look of crowdLooks(seed, 3, IDS)) {
        for (const id of Object.values(look)) if (id) expect(DRAWABLE_IDS.has(id)).toBe(true);
        expect(look.shirt).toMatch(/^shirt\./);
        expect(look.bottom).toMatch(/^bottom\./);
        expect(look.shoes).toMatch(/^shoes\./);
        expect(look.tone).toMatch(/^tone\./);
        expect(look.headAccessory ?? "head_accessory.").toMatch(/^head_accessory\./);
        expect(look.outerwear ?? "outerwear.").toMatch(/^outerwear\./);
        expect(look.bodyAccessory ?? "body_accessory.").toMatch(/^body_accessory\./);
      }
    }
  });

  it("never leaves a figure bare, and never repeats a shirt or a skin in one crowd", () => {
    for (const seed of ["a", "b", "c", "d", "e", "f", "g", "h"]) {
      const crowd = crowdLooks(seed, 3, IDS);
      for (const look of crowd) expect(look.headAccessory ?? look.outerwear ?? look.bodyAccessory).toBeTruthy();
      expect(new Set(crowd.map((look) => look.shirt)).size).toBe(3);
      expect(new Set(crowd.map((look) => look.tone)).size).toBe(3);
    }
  });

  it("gives many different crowds, so the stories are not always the same", () => {
    const seen = new Set(Array.from({ length: 30 }, (_, i) => JSON.stringify(crowdLooks(`story-${i}`, 3, IDS))));
    expect(seen.size).toBeGreaterThan(25);
  });

  it("copes with a catalog that is missing a place", () => {
    const look = crowdLooks("a", 2, ["shirt.tee-white", "bottom.jeans", "shoes.sneakers", "tone.medium"])[0]!;
    expect(look.headAccessory).toBeNull();
    expect(look.shirt).toBe("shirt.tee-white");
  });
});
