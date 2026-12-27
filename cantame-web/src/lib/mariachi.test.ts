import { describe, expect, it } from "vitest";
import type { Look } from "@/types/portrait";
import { drawableLook, GENERIC_LOOK, nextStep, sameLook, visibilityShows, withSideVisible } from "./mariachi";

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

describe("withSideVisible", () => {
  it("turns a figure on without touching the other", () => {
    expect(withSideVisible("NONE", "SELF", true)).toBe("SELF");
    expect(withSideVisible("NONE", "OTHERS", true)).toBe("OTHERS");
    expect(withSideVisible("SELF", "OTHERS", true)).toBe("BOTH");
    expect(withSideVisible("OTHERS", "SELF", true)).toBe("BOTH");
  });

  it("turns a figure off without touching the other", () => {
    expect(withSideVisible("BOTH", "SELF", false)).toBe("OTHERS");
    expect(withSideVisible("BOTH", "OTHERS", false)).toBe("SELF");
    expect(withSideVisible("SELF", "SELF", false)).toBe("NONE");
    expect(withSideVisible("OTHERS", "OTHERS", false)).toBe("NONE");
  });

  it("leaves it as it was when the switch is already in that position", () => {
    expect(withSideVisible("BOTH", "SELF", true)).toBe("BOTH");
    expect(withSideVisible("NONE", "OTHERS", false)).toBe("NONE");
  });
});

describe("nextStep", () => {
  it("asks for the first song of a draft when there is none", () => {
    expect(nextStep(0, 0, false)).toEqual({ key: "first" });
  });

  it("says a draft can be created with one song, however many fit", () => {
    expect(nextStep(1, 0, false)).toEqual({ key: "create" });
    expect(nextStep(5, 0, false)).toEqual({ key: "create" });
  });

  it("asks for songs from others once it is created and nobody sent any", () => {
    expect(nextStep(3, 0, true)).toEqual({ key: "ask" });
  });

  it("says they can be compared once it is created and there are songs on both sides", () => {
    expect(nextStep(3, 1, true)).toEqual({ key: "compare" });
  });

  it("never talks about room for more own songs once it is created: they are sealed", () => {
    expect(nextStep(1, 0, true).key).not.toBe("first");
    expect(nextStep(1, 0, true).key).not.toBe("create");
  });
});
