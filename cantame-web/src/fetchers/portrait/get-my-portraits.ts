import { apiGetOffsetPage } from "@/lib/api-client";
import type { PortraitSummary } from "@/types/portrait";

export const MY_PORTRAITS_PAGE_SIZE = 20;

type Params = { page: number; signal?: AbortSignal };

/** The owner's portraits, newest first, without their looks */
async function getMyPortraits({ page, signal }: Params) {
  return apiGetOffsetPage<PortraitSummary>("/portraits/me", { page, limit: MY_PORTRAITS_PAGE_SIZE }, signal);
}

export default getMyPortraits;
