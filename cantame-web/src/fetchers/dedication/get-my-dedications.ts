import { apiGetCursorPage } from "@/lib/api-client";
import type { Dedication } from "@/types/dedication";
import { DEDICATIONS_PAGE_SIZE } from "./get-serenade-dedications";

/** All the dedications of the owner's serenade, hidden ones included, once it has opened */
async function getMyDedications({ after, signal }: { after?: string; signal?: AbortSignal }) {
  return apiGetCursorPage<Dedication>("/serenades/me/dedications", { after, limit: DEDICATIONS_PAGE_SIZE }, signal);
}

export default getMyDedications;
