import { apiDelete } from "@/lib/api-client";

/** Throws away a mariachi that was never created, with its songs. Only a draft can be discarded. */
async function discardPortrait(slug: string): Promise<void> {
  return apiDelete(`/portraits/me/${encodeURIComponent(slug)}`);
}

export default discardPortrait;
