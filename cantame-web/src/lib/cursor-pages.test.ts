import { describe, expect, it } from "vitest";
import type { CursorPagination, Page } from "@/types/api";
import { flattenPages, nextCursor } from "./cursor-pages";

const page = (items: number[], hasNextPage: boolean, next: string | null): Page<number, CursorPagination> => ({
  items,
  pagination: { type: "cursor", limit: 2, hasNextPage, nextCursor: next, currentCursor: null },
});

describe("cursor pages", () => {
  it("asks for the next page only when there is one and the server gave a cursor", () => {
    expect(nextCursor(page([1, 2], true, "c1"))).toBe("c1");
    expect(nextCursor(page([1, 2], false, null))).toBeUndefined();
    expect(nextCursor(page([1, 2], true, null))).toBeUndefined();
  });

  it("flattens pages in order", () => {
    expect(flattenPages([page([1, 2], true, "c"), page([3], false, null)])).toEqual([1, 2, 3]);
    expect(flattenPages(undefined)).toEqual([]);
  });
});
