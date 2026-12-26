import { apiPost } from "@/lib/api-client";
import type { Portrait } from "@/types/portrait";

/** A new, empty portrait. A person can have a few active ones at a time. */
async function createPortrait(): Promise<Portrait> {
  return apiPost<Portrait>("/portraits");
}

export default createPortrait;
