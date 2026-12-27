import { describe, expect, it } from "vitest";
import { formatCountdown, formatFullDate, isSameDay } from "./time";

const s = 1000;
const min = 60 * s;
const h = 60 * min;
const d = 24 * h;

describe("formatCountdown", () => {
  it.each([
    [0, "0 s"],
    [-5 * s, "0 s"],
    [42 * s, "42 s"],
    [5 * min + 7 * s, "5 min 7 s"],
    [3 * h + 12 * min + 59 * s, "3 h 12 min"],
    [2 * d + 4 * h + 30 * min, "2 d 4 h"],
  ])("%d ms -> %s", (ms, expected) => {
    expect(formatCountdown(ms)).toBe(expected);
  });
});

describe("formatFullDate", () => {
  it("writes the day, the month and the year", () => {
    expect(formatFullDate("2026-12-22T18:00:00Z", "UTC")).toBe("22 de diciembre de 2026");
  });
});

describe("isSameDay", () => {
  it("is true for two instants of the same calendar day in that zone", () => {
    expect(isSameDay("2026-12-22T01:00:00Z", Date.parse("2026-12-22T23:30:00Z"), "UTC")).toBe(true);
  });

  it("is false on the next day", () => {
    expect(isSameDay("2026-12-22T23:30:00Z", Date.parse("2026-12-23T00:10:00Z"), "UTC")).toBe(false);
  });

  it("looks at the day in the zone of the person, not in UTC", () => {
    // 03:00 UTC on the 23rd is still the 22nd in Mexico City
    expect(isSameDay("2026-12-23T03:00:00Z", Date.parse("2026-12-22T20:00:00Z"), "America/Mexico_City")).toBe(true);
  });
});
