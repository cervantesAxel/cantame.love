import { apiGet } from "@/lib/api-client";
import type { UserPreferences } from "@/types/user-preferences";

/** Without a saved choice the server answers with the defaults, so this never 404s */
async function getPreferences(): Promise<UserPreferences> {
  return apiGet<UserPreferences>("/users/me/preferences");
}

export default getPreferences;
