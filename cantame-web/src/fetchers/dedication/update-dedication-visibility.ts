import { apiPatch } from "@/lib/api-client";
import type { Dedication, DedicationStatus } from "@/types/dedication";

async function updateDedicationVisibility({ id, status }: { id: string; status: DedicationStatus }): Promise<Dedication> {
  return apiPatch<Dedication>(`/dedications/${encodeURIComponent(id)}/visibility`, { status });
}

export default updateDedicationVisibility;
