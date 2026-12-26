import { apiPatch } from "@/lib/api-client";
import type { UserPreferences } from "@/types/user-preferences";

/** The first change creates the row; the answer is what was kept */
async function updatePreferences(preferences: UserPreferences): Promise<UserPreferences> {
  return apiPatch<UserPreferences>("/users/me/preferences", preferences);
}

export default updatePreferences;
