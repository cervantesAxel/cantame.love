import { createInstance } from "i18next";
import { beforeAll, describe, expect, it } from "vitest";
import es from "@/i18n/es.json";
import { formatTimeLeft } from "./time-left";

const DAY = 86_400_000;
const HOUR = 3_600_000;
const MINUTE = 60_000;

describe("formatTimeLeft", () => {
  const i18n = createInstance();
  beforeAll(async () => {
    await i18n.init({ lng: "es", resources: { es: { translation: es } }, interpolation: { escapeValue: false } });
  });
  const left = (ms: number) => formatTimeLeft(ms, i18n.t.bind(i18n));

  it("counts days while there are whole days", () => {
    expect(left(48 * DAY + 5 * HOUR)).toBe("48 días");
    expect(left(2 * DAY)).toBe("2 días");
  });

  it("says one day in the singular", () => {
    expect(left(DAY)).toBe("1 día");
    expect(left(DAY + 23 * HOUR)).toBe("1 día");
  });

  it("goes to hours and minutes on the last day", () => {
    expect(left(DAY - 1)).toBe("23 h 59 min");
    expect(left(5 * HOUR + 12 * MINUTE + 40_000)).toBe("5 h 12 min");
    expect(left(HOUR)).toBe("1 h 0 min");
  });

  it("goes to minutes in the last hour", () => {
    expect(left(12 * MINUTE + 5000)).toBe("12 min");
  });

  it("never says zero or a negative time", () => {
    expect(left(30_000)).toBe("menos de 1 min");
    expect(left(0)).toBe("menos de 1 min");
    expect(left(-5000)).toBe("menos de 1 min");
  });
});
