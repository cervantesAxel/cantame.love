import type { TFunction } from "i18next";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * How long is left, in the unit that says it best: days while there are whole days, hours and minutes on the last
 * day, minutes after that. "48 días", "5 h 12 min", "12 min", "menos de 1 min".
 */
export function formatTimeLeft(ms: number, t: TFunction): string {
  const safe = Math.max(0, Math.floor(ms));
  const days = Math.floor(safe / DAY);
  if (days > 0) return t("timeLeft.days", { count: days });

  const hours = Math.floor(safe / HOUR);
  const minutes = Math.floor((safe % HOUR) / MINUTE);
  if (hours > 0) return t("timeLeft.hours", { hours, minutes });
  if (minutes > 0) return t("timeLeft.minutes", { minutes });
  return t("timeLeft.lessThanMinute");
}
