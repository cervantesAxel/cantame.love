import type { TFunction } from "i18next";

/**
 * A serenade is created without a title, so the page builds one when it shows it: "Serenata de Ana".
 * A title someone gave it always wins.
 */
export function serenadeTitle(title: string | null | undefined, displayName: string | null | undefined, t: TFunction): string {
  const given = title?.trim();
  if (given) return given;

  const firstName = displayName?.trim().split(/\s+/)[0];
  return firstName ? t("serenade.defaultTitle", { name: firstName }) : t("serenade.yours");
}
