import type { TFunction } from "i18next";
import { describe, expect, it } from "vitest";
import i18n from "@/i18n";
import { describeError } from "./error-message";
import { HttpError, NetworkError } from "./http-error";

const t = i18n.t.bind(i18n) as TFunction;

describe("describeError", () => {
  it("explains known domain errors in Spanish, whatever the status", () => {
    expect(describeError(new HttpError(409, ["This serenade is no longer receiving dedications"]), t)).toBe(
      "Esta serenata ya no recibe dedicatorias.",
    );
    expect(describeError(new HttpError(403, ["The dedications stay sealed until the serenade opens"]), t)).toContain("en secreto");
    expect(describeError(new HttpError(422, ["Song with id 123 was not found"]), t)).toBe("No encontramos esa canción. Elige otra.");
  });

  it("falls back to the status for unknown messages and never leaks the English text", () => {
    const text = describeError(new HttpError(429, ["Too many requests"]), t);
    expect(text).toBe("Vas muy rápido. Espera un momento e inténtalo de nuevo.");
    expect(text).not.toContain("Too many");
    expect(describeError(new HttpError(503, ["upstream exploded"]), t)).toContain("de nuestro lado");
  });

  it("handles network failures and unexpected values", () => {
    expect(describeError(new NetworkError(), t)).toContain("conexión");
    expect(describeError("boom", t)).toBe("Ocurrió un error inesperado.");
  });

  it("has a Spanish text for every key it can return", () => {
    const keys = ["noSeason", "serenadeExists", "creationClosed", "notReceiving", "sealed", "catalogDown", "accountDisabled", "songNotFound", "noSerenade"];
    for (const key of keys) expect(i18n.exists(`errors.${key}`)).toBe(true);
  });
});
