import type { OffsetPagination, Page } from "@/types/api";

/** The items of every loaded page of an offset endpoint, in order */
export function flattenOffsetPages<T>(pages: Array<Page<T, OffsetPagination>> | undefined): T[] {
  return pages?.flatMap((page) => page.items) ?? [];
}
