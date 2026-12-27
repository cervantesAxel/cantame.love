import { describe, expect, it } from "vitest";
import type { Dedication } from "@/types/dedication";
import { planLayout, rowsFor } from "./card-format";

const dedication = (id: number, message: string | null = `Mensaje ${id}`): Dedication => ({
  id: `d${id}`,
  song: { provider: "ITUNES", externalId: `${id}`, title: `Canción ${id}`, artist: "Artista", thumbnailUrl: null },
  fromName: null,
  message,
  status: "VISIBLE",
  createdAt: "2026-12-01T00:00:00Z",
});

const many = (count: number, withMessage = true) => Array.from({ length: count }, (_, i) => dedication(i + 1, withMessage ? undefined : null));

describe("rowsFor", () => {
  it.each([
    [1, [[12]]],
    [2, [[7, 5]]],
    [3, [[7, 5], [12]]],
    [4, [[7, 5], [6, 6]]],
    [5, [[7, 5], [4, 4, 4]]],
    [6, [[7, 5], [4, 4, 4], [12]]],
    [8, [[7, 5], [4, 4, 4], [7, 5], [12]]],
    [10, [[7, 5], [4, 4, 4], [7, 5], [4, 4, 4]]],
  ])("%d cards -> %j", (count, rows) => {
    expect(rowsFor(count)).toEqual(rows);
  });

  it("always closes every row on exactly 12 columns, for any number of cards", () => {
    for (let count = 1; count <= 40; count++) {
      const rows = rowsFor(count);
      expect(rows.flat().length).toBe(count);
      for (const row of rows) expect(row.reduce((sum, span) => sum + span, 0)).toBe(12);
    }
  });
});

describe("planLayout", () => {
  it("puts the first dedication with a message first and keeps the order of the others", () => {
    const plan = planLayout([dedication(1, null), dedication(2, null), dedication(3), dedication(4)]);
    expect(plan.map((card) => card.dedication.id)).toEqual(["d3", "d1", "d2", "d4"]);
  });

  it("leaves the order alone when the first one already has a message", () => {
    const plan = planLayout(many(3));
    expect(plan.map((card) => card.dedication.id)).toEqual(["d1", "d2", "d3"]);
  });

  it("never gives a dedication without a message a card that is a quote", () => {
    for (let count = 1; count <= 12; count++) {
      for (const card of planLayout(many(count, false))) {
        expect(["featured", "message", "wave"]).not.toContain(card.format);
      }
    }
  });

  it("uses the wide dark card, then the pink one, for the first two that have a message", () => {
    expect(planLayout(many(2)).map((card) => card.format)).toEqual(["featured", "message"]);
  });

  it("takes the columns of the 12-column grid from the rows", () => {
    expect(planLayout(many(3)).map((card) => card.span)).toEqual([7, 5, 12]);
    expect(planLayout(many(4)).map((card) => card.span)).toEqual([7, 5, 6, 6]);
  });

  it("is empty for no dedications", () => {
    expect(planLayout([])).toEqual([]);
  });

  it("leaves no hole between 768px and 1023px: the columns of the two-column grid always fill their rows", () => {
    for (let count = 1; count <= 40; count++) {
      let column = 0;
      for (const card of planLayout(many(count))) {
        const takesBoth = card.className.includes("md:col-span-2");
        if (takesBoth) {
          expect(column).toBe(0);
        } else {
          column = (column + 1) % 2;
        }
      }
      expect(column).toBe(0);
    }
  });
});
