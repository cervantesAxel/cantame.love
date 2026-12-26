import { describe, expect, it } from "vitest";
import type { Look } from "@/types/portrait";
import { GENERIC_LOOK } from "./mariachi";
import { danceOf } from "./mariachi-dance";

const wear = (changes: Partial<Look>): Look => ({ ...GENERIC_LOOK, ...changes });

describe("danceOf", () => {
  it("sways when nothing it wears says a style", () => {
    expect(danceOf(GENERIC_LOOK)).toBe("sway");
  });

  it("plays the guitar whenever it carries one, whatever else it wears", () => {
    expect(danceOf(wear({ bodyAccessory: "body_accessory.guitar" }))).toBe("guitar");
    expect(
      danceOf(wear({ bodyAccessory: "body_accessory.guitar", headAccessory: "head_accessory.sombrero", outerwear: "outerwear.charro-jacket", bottom: "bottom.charro-pants" })),
    ).toBe("guitar");
  });

  it("stomps in a charro suit", () => {
    expect(danceOf(wear({ headAccessory: "head_accessory.sombrero", outerwear: "outerwear.charro-jacket" }))).toBe("regional");
  });

  it("goes to the disco with sparkles and platforms", () => {
    expect(danceOf(wear({ shirt: "shirt.sparkle", shoes: "shoes.platform" }))).toBe("disco");
  });

  it("headbangs in leather", () => {
    expect(danceOf(wear({ outerwear: "outerwear.leather-black", shirt: "shirt.band-tee" }))).toBe("rock");
  });

  it("bounces with a cap, a chain and joggers, and mixes the booth with the headphones", () => {
    expect(danceOf(wear({ headAccessory: "head_accessory.cap", bodyAccessory: "body_accessory.chain", bottom: "bottom.joggers" }))).toBe("urban");
    expect(danceOf(wear({ headAccessory: "head_accessory.headphones" }))).toBe("dj");
  });

  it("follows the style that weighs the most in a mix", () => {
    // two regional pieces against one rock piece
    expect(danceOf(wear({ headAccessory: "head_accessory.sombrero", bottom: "bottom.charro-pants", outerwear: "outerwear.leather-black" }))).toBe("regional");
  });

  it("is the same every time, and ignores ids it does not know", () => {
    const look = wear({ headAccessory: "head_accessory.from-the-future", shirt: "shirt.sparkle" });
    expect(danceOf(look)).toBe(danceOf(look));
    expect(danceOf(look)).toBe("disco");
  });

  it("breaks a tie by a fixed order", () => {
    // 3 regional (sombrero) against 3 rock (leather): regional is asked first
    expect(danceOf(wear({ headAccessory: "head_accessory.sombrero", outerwear: "outerwear.leather-black" }))).toBe("regional");
  });
});
