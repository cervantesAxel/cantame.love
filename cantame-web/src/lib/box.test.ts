import { describe, expect, it } from "vitest";
import { discsInBox, MAX_BOX_DISCS } from "@/components/vinyl/sealed-box";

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
