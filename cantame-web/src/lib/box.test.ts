import { describe, expect, it } from "vitest";
import { discsInBox, MAX_BOX_DISCS, sleeveSlots } from "@/components/vinyl/sealed-box";

describe("discsInBox", () => {
  it("draws one sleeve per dedication", () => {
    expect(discsInBox(0)).toBe(0);
    expect(discsInBox(1)).toBe(1);
    expect(discsInBox(5)).toBe(5);
  });

  it("stops at nine, however many arrive", () => {
    expect(MAX_BOX_DISCS).toBe(9);
    expect(discsInBox(9)).toBe(9);
    expect(discsInBox(10)).toBe(9);
    expect(discsInBox(4000)).toBe(9);
  });

  it("never draws a negative or fractional count", () => {
    expect(discsInBox(-3)).toBe(0);
    expect(discsInBox(2.9)).toBe(2);
  });
});

describe("sleeveSlots", () => {
  const span = (slots: { x: number }[]) => slots[slots.length - 1]!.x - slots[0]!.x;

  it("draws nothing for no slots", () => {
    expect(sleeveSlots(0)).toEqual([]);
    expect(sleeveSlots(-2)).toEqual([]);
  });

  it("puts a single sleeve straight in the middle", () => {
    expect(sleeveSlots(1)).toEqual([{ x: 200, angle: 0 }]);
  });

  it("keeps two sleeves together, side by side, instead of at the ends", () => {
    const [a, b] = sleeveSlots(2);
    expect(b!.x - a!.x).toBeLessThanOrEqual(46);
    expect(b!.x - a!.x).toBeGreaterThan(31);
    expect((a!.x + b!.x) / 2).toBe(200);
  });

  it("spreads wider with each sleeve until the crate is full, and never past what nine used to take", () => {
    const spans = [2, 3, 4, 5, 6, 7, 8, 9].map((n) => span(sleeveSlots(n)));
    // Two to six grow with every sleeve added
    for (let i = 1; i <= 4; i++) expect(spans[i]).toBeGreaterThan(spans[i - 1]! + 1);
    // From seven the row is as wide as it gets and the sleeves only squeeze closer
    for (const full of spans.slice(5)) expect(full).toBeCloseTo(243.6, 5);
    expect(Math.max(...spans)).toBeLessThanOrEqual(243.6 + 1e-9);
  });

  it("is always centred and leans the outer sleeves outwards", () => {
    for (const n of [2, 3, 6, 9]) {
      const slots = sleeveSlots(n);
      expect(slots[0]!.x + slots[n - 1]!.x).toBeCloseTo(400, 5);
      expect(slots[0]!.angle).toBeLessThan(0);
      expect(slots[n - 1]!.angle).toBeGreaterThan(0);
      expect(Math.abs(slots[n - 1]!.angle)).toBeLessThanOrEqual(15);
    }
  });
});
