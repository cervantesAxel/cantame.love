import type { TFunction } from "i18next";
import type { Dedication } from "@/types/dedication";

/** "De Mariana", or "Sin firma" when the sender did not leave a name */
export function senderLabel(dedication: Pick<Dedication, "fromName">, t: TFunction): string {
  const name = dedication.fromName?.trim();
  return name ? t("dedication.from", { name }) : t("dedication.fromAnonymous");
}

/** "0:07" */
export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
}
