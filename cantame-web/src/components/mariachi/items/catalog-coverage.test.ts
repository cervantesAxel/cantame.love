import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { DRAWABLE_IDS } from "./index";

/*
 * The API decides the figure with the ids of its catalog, and this front end is what draws them: they are two halves
 * of one contract. An item added to the catalog without its drawing would show up as a figure missing a piece, so
 * this reads the migrations of the API (the repository keeps both side by side) and fails until it is drawn.
 */
const MIGRATIONS = resolve(__dirname, "../../../../../cantame-api/src/main/resources/db/migration");
const ITEM = /\('([a-z_]+\.[a-z0-9-]+)',\s*'([A-Z_]+)'\)/g;

function catalogIds(): string[] {
  const ids = new Set<string>();
  for (const file of readdirSync(MIGRATIONS).filter((name) => name.endsWith(".sql"))) {
    const sql = readFileSync(resolve(MIGRATIONS, file), "utf8");
    for (const match of sql.matchAll(ITEM)) {
      const [, id, slot] = match;
      if (id?.startsWith(`${slot?.toLowerCase()}.`)) ids.add(id);
    }
  }
  return [...ids].sort();
}

describe.skipIf(!existsSync(MIGRATIONS))("the catalog of the API", () => {
  it("has items", () => {
    expect(catalogIds().length).toBeGreaterThanOrEqual(30);
  });

  it("has a drawing for every item", () => {
    const missing = catalogIds().filter((id) => !DRAWABLE_IDS.has(id));

    expect(missing).toEqual([]);
  });

  it("does not keep drawings of items that left the catalog", () => {
    const inCatalog = new Set(catalogIds());
    const orphans = [...DRAWABLE_IDS].filter((id) => !inCatalog.has(id));

    expect(orphans).toEqual([]);
  });
});
