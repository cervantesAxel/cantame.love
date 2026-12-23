import { describe, expect, it } from "vitest";
import { CARD_FORMATS, CARD_SPAN, cardFormat } from "./card-format";

describe("cardFormat", () => {
  it("goes through the five formats in the order of the design", () => {
    expect([0, 1, 2, 3, 4].map(cardFormat)).toEqual(["featured", "message", "cover", "bubble", "wave"]);
  });

  it("starts over after the fifth", () => {
    expect(cardFormat(5)).toBe("featured");
    expect(cardFormat(11)).toBe("message");
    expect(cardFormat(14)).toBe("wave");
  });

  it("is safe with a negative index", () => {
    expect(cardFormat(-1)).toBe("wave");
  });

  it("fills each group of five with two full rows of 12 columns", () => {
    const span = (format: (typeof CARD_FORMATS)[number]) => Number(CARD_SPAN[format].split("-").pop());
    expect(span("featured") + span("message")).toBe(12);
    expect(span("cover") + span("bubble") + span("wave")).toBe(12);
  });
});
