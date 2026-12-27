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

  it("explains the errors of the mariachi in Spanish, whatever number the API puts in them", () => {
    const explain = (status: number, message: string) => describeError(new HttpError(status, [message]), t);

    expect(explain(409, "You can have at most 1 open portrait at a time; archive or discard it first")).toContain("Ya tienes un mariachi abierto");
    expect(explain(409, "This portrait was already created: its songs can no longer be changed")).toContain("sus canciones no se pueden cambiar");
    expect(explain(409, "This portrait has not been created yet")).toBe("Este mariachi todavía no está creado.");
    expect(explain(409, "Add at least 1 song before creating the portrait")).toContain("al menos una canción");
    expect(explain(409, "Only a portrait that has not been created yet can be discarded; archive the others")).toContain("todavía no está creado");
    expect(explain(409, "A portrait takes at most 5 songs of its owner")).toContain("canciones propias");
    expect(explain(409, "You can send at most 3 songs to a portrait")).toContain("máximo de canciones a este mariachi");
    expect(explain(409, "This portrait is archived and no longer changes")).toContain("ya está terminado");
    expect(explain(409, "That song is already among your picks")).toBe("Esa canción ya está entre las tuyas.");
    expect(explain(409, "You already sent that song to this portrait")).toBe("Esa canción ya la mandaste a este mariachi.");
    expect(explain(404, "Portrait ana-abc123 not found")).toBe("No encontramos ese mariachi.");
    expect(explain(404, "Portrait song 4c1e not found")).toBe("No encontramos esa canción. Elige otra.");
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
    const keys = ["noSeason", "serenadeExists", "creationClosed", "notReceiving", "sealed", "catalogDown", "accountDisabled", "songNotFound", "noSerenade",
      "portraitNotFound", "portraitLimit", "portraitArchived", "ownSongLimit", "ownSongAlreadyAdded", "contributionLimit", "songAlreadySent"];
    for (const key of keys) expect(i18n.exists(`errors.${key}`)).toBe(true);
  });
});
