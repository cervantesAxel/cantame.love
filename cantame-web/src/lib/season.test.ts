import { describe, expect, it } from "vitest";
import type { Season } from "@/types/season";
import { nextPhaseChange, seasonPhase } from "./season";

const season: Season = {
  seasonId: "s1",
  slug: "san-valentin-2027",
  startsAt: "2027-01-10T00:00:00Z",
  receivingEndsAt: "2027-02-13T00:00:00Z",
  opensAt: "2027-02-14T00:00:00Z",
};
const at = (iso: string) => Date.parse(iso);

describe("seasonPhase", () => {
  it.each([
    ["2027-01-09T23:59:59Z", "upcoming"],
    ["2027-01-10T00:00:00Z", "receiving"],
    ["2027-02-12T23:59:59Z", "receiving"],
    ["2027-02-13T00:00:00Z", "preparing"],
    ["2027-02-13T23:59:59Z", "preparing"],
    ["2027-02-14T00:00:00Z", "opened"],
    ["2027-03-01T00:00:00Z", "opened"],
  ])("%s is %s", (now, phase) => {
    expect(seasonPhase(season, at(now))).toBe(phase);
  });
});

describe("nextPhaseChange", () => {
  it("points at the instant the phase ends, and at nothing once opened", () => {
    expect(nextPhaseChange(season, at("2027-01-01T00:00:00Z"))).toBe(season.startsAt);
    expect(nextPhaseChange(season, at("2027-02-01T00:00:00Z"))).toBe(season.receivingEndsAt);
    expect(nextPhaseChange(season, at("2027-02-13T12:00:00Z"))).toBe(season.opensAt);
    expect(nextPhaseChange(season, at("2027-02-20T00:00:00Z"))).toBeNull();
  });
});
