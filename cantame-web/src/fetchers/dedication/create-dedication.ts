import { apiPost } from "@/lib/api-client";
import type { Dedication } from "@/types/dedication";

export type CreateDedicationRequest = {
  slug: string;
  externalId: string;
  fromName?: string;
  message?: string;
};

/** The server resolves title, artist and cover from the catalog: the client only says which song */
async function createDedication({ slug, ...body }: CreateDedicationRequest): Promise<Dedication> {
  return apiPost<Dedication>(`/serenades/${encodeURIComponent(slug)}/dedications`, body);
}

export default createDedication;
