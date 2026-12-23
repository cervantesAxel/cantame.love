import type { TFunction } from "i18next";
import { describe, expect, it } from "vitest";
import i18n from "@/i18n";
import { serenadeHeading, serenadeTitle } from "./serenade-title";

const t = i18n.t.bind(i18n) as TFunction;

describe("serenadeTitle", () => {
  it("builds 'Serenata de <first name>' when the serenade has no title", () => {
    expect(serenadeTitle(null, "Ana María López", t)).toBe("Serenata de Ana");
    expect(serenadeTitle(undefined, "  Luis ", t)).toBe("Serenata de Luis");
  });

  it("treats a blank title as no title", () => {
    expect(serenadeTitle("   ", "Ana", t)).toBe("Serenata de Ana");
  });

  it("keeps a title someone gave it", () => {
    expect(serenadeTitle("Para mi vida", "Ana", t)).toBe("Para mi vida");
  });

  it("does not print 'de undefined' when the name is not known", () => {
    expect(serenadeTitle(null, "", t)).toBe("Tu serenata");
    expect(serenadeTitle(null, undefined, t)).toBe("Tu serenata");
  });
});

describe("serenadeHeading", () => {
  it("splits 'La serenata' from the italic 'de <first name>'", () => {
    expect(serenadeHeading(null, "Axel Cervantes", t)).toEqual({ lead: "La serenata", accent: "de Axel" });
  });

  it("shows a given title plain, with no accent", () => {
    expect(serenadeHeading("Para mi vida", "Ana", t)).toEqual({ lead: "Para mi vida", accent: "" });
  });

  it("falls back to 'Tu serenata' without a name", () => {
    expect(serenadeHeading(null, "", t)).toEqual({ lead: "Tu serenata", accent: "" });
  });
});
