import { apiGetCursorPage } from "@/lib/api-client";
import type { Dedication } from "@/types/dedication";

export const DEDICATIONS_PAGE_SIZE = 20;

type Params = { slug: string; after?: string; signal?: AbortSignal };

/** Visible dedications of a serenade, only once it has opened */
async function getSerenadeDedications({ slug, after, signal }: Params) {
  return apiGetCursorPage<Dedication>(
    `/serenades/${encodeURIComponent(slug)}/dedications`,
    { after, limit: DEDICATIONS_PAGE_SIZE },
    signal,
  );
}

export default getSerenadeDedications;
