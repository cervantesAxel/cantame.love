import { describe, expect, it } from "vitest";
import { COVER_VARIANTS, coverVariant } from "./cover";
import { hashString, seededRandom } from "./seeded";
import { waveformBars } from "./waveform";

describe("seeded helpers", () => {
  it("hashes the same text to the same number, and different text to different ones", () => {
    expect(hashString("1440651489")).toBe(hashString("1440651489"));
    expect(hashString("a")).not.toBe(hashString("b"));
  });

  it("gives a stable sequence for a seed", () => {
    const first = seededRandom("x");
    const second = seededRandom("x");
    expect([first(), first(), first()]).toEqual([second(), second(), second()]);
  });
});

describe("coverVariant", () => {
  it("always picks the same illustration for a song", () => {
    expect(coverVariant("1440651489")).toBe(coverVariant("1440651489"));
  });

  it("uses every illustration of the design across many songs", () => {
    const used = new Set(Array.from({ length: 200 }, (_, index) => coverVariant(`song-${index}`)));
    expect([...used].sort()).toEqual([...COVER_VARIANTS].sort());
  });
});

describe("waveformBars", () => {
  it("has the requested number of bars, all visible and never above the top", () => {
    const bars = waveformBars("song", 48);
    expect(bars).toHaveLength(48);
    expect(Math.min(...bars)).toBeGreaterThanOrEqual(0.18);
    expect(Math.max(...bars)).toBeLessThanOrEqual(1);
  });

  it("is the same every time for a song and different between songs", () => {
    expect(waveformBars("a", 30)).toEqual(waveformBars("a", 30));
    expect(waveformBars("a", 30)).not.toEqual(waveformBars("b", 30));
  });
});
