import type { CursorPagination, Page } from "@/types/api";

/** getNextPageParam for the cursor endpoints: undefined stops the infinite query */
export function nextCursor<T>(lastPage: Page<T, CursorPagination>): string | undefined {
  const { hasNextPage, nextCursor } = lastPage.pagination;
  return hasNextPage && nextCursor ? nextCursor : undefined;
}

export function flattenPages<T>(pages: Array<Page<T, CursorPagination>> | undefined): T[] {
  return pages?.flatMap((page) => page.items) ?? [];
}
