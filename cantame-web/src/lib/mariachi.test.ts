import { describe, expect, it } from "vitest";
import type { Look } from "@/types/portrait";
import { drawableLook, GENERIC_LOOK, sameLook, visibilityShows } from "./mariachi";

const all = () => true;
const none = () => false;

describe("drawableLook", () => {
  it("keeps what can be drawn", () => {
    const look: Look = { ...GENERIC_LOOK, outerwear: "outerwear.bomber", headAccessory: "head_accessory.cap" };

    expect(drawableLook(look, all)).toEqual(look);
  });

  it("drops an extra it cannot draw instead of failing", () => {
    const look: Look = { ...GENERIC_LOOK, outerwear: "outerwear.from-the-future", bodyAccessory: "body_accessory.jetpack" };

    const drawable = drawableLook(look, (id) => !id.includes("future") && !id.includes("jetpack"));

    expect(drawable.outerwear).toBeNull();
    expect(drawable.bodyAccessory).toBeNull();
    expect(drawable.shirt).toBe(look.shirt);
  });

  it("falls back to plain clothes in the places that must always be filled", () => {
    const look: Look = { ...GENERIC_LOOK, shirt: "shirt.new", bottom: "bottom.new", shoes: "shoes.new", tone: "tone.new" };

    expect(drawableLook(look, none)).toEqual({
      headAccessory: null,
      outerwear: null,
      bodyAccessory: null,
      shirt: "shirt.tee-white",
      bottom: "bottom.jeans",
      shoes: "shoes.sneakers",
      tone: "tone.medium",
    });
  });
});

describe("sameLook", () => {
  it("compares every place", () => {
    expect(sameLook(GENERIC_LOOK, { ...GENERIC_LOOK })).toBe(true);
    expect(sameLook(GENERIC_LOOK, { ...GENERIC_LOOK, shoes: "shoes.boots" })).toBe(false);
    expect(sameLook(GENERIC_LOOK, { ...GENERIC_LOOK, outerwear: "outerwear.bomber" })).toBe(false);
  });

  it("treats a missing look as different from any look, and two missing ones as the same", () => {
    expect(sameLook(null, null)).toBe(true);
    expect(sameLook(null, GENERIC_LOOK)).toBe(false);
  });
});

describe("visibilityShows", () => {
  it("opens only the sides the owner allows", () => {
    expect(visibilityShows("NONE", "SELF")).toBe(false);
    expect(visibilityShows("NONE", "OTHERS")).toBe(false);
    expect(visibilityShows("SELF", "SELF")).toBe(true);
    expect(visibilityShows("SELF", "OTHERS")).toBe(false);
    expect(visibilityShows("OTHERS", "OTHERS")).toBe(true);
    expect(visibilityShows("OTHERS", "SELF")).toBe(false);
    expect(visibilityShows("BOTH", "SELF")).toBe(true);
    expect(visibilityShows("BOTH", "OTHERS")).toBe(true);
  });
});
