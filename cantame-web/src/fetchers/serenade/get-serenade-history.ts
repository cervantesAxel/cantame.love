import { apiGetOffsetPage } from "@/lib/api-client";
import type { Serenade } from "@/types/serenade";

export const HISTORY_PAGE_SIZE = 10;

async function getSerenadeHistory({ page, signal }: { page: number; signal?: AbortSignal }) {
  return apiGetOffsetPage<Serenade>("/serenades/me/history", { page, limit: HISTORY_PAGE_SIZE }, signal);
}

export default getSerenadeHistory;
