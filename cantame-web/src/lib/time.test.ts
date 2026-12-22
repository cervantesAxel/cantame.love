import { describe, expect, it } from "vitest";
import { formatCountdown } from "./time";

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
