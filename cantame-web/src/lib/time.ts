const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** "2 d 4 h", "4 h 12 min", "12 min 30 s", "30 s". Only the two largest units, so it stays short. */
export function formatCountdown(ms: number): string {
  const safe = Math.max(0, Math.floor(ms));
  const days = Math.floor(safe / DAY);
  const hours = Math.floor((safe % DAY) / HOUR);
  const minutes = Math.floor((safe % HOUR) / MINUTE);
  const seconds = Math.floor((safe % MINUTE) / SECOND);

  if (days > 0) return `${days} d ${hours} h`;
  if (hours > 0) return `${hours} h ${minutes} min`;
  if (minutes > 0) return `${minutes} min ${seconds} s`;
  return `${seconds} s`;
}

const LOCALE = "es-MX";

export function formatDate(iso: string, timeZone?: string): string {
  return new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "long", timeZone }).format(new Date(iso));
}

/** "22 de diciembre de 2026": the full date, for things that belong to a year */
export function formatFullDate(iso: string, timeZone?: string): string {
  return new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "long", year: "numeric", timeZone }).format(new Date(iso));
}

/** Whether the instant `iso` falls on the same calendar day as `now` (ms), in the given zone or the browser's */
export function isSameDay(iso: string, now: number, timeZone?: string): boolean {
  const day = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone });
  return day.format(new Date(iso)) === day.format(new Date(now));
}

export function formatTime(iso: string, timeZone?: string): string {
  return new Intl.DateTimeFormat(LOCALE, { hour: "numeric", minute: "2-digit", timeZone }).format(new Date(iso));
}

export function formatDateTime(iso: string, timeZone?: string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  }).format(new Date(iso));
}

export function browserTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

// setTimeout stores its delay in a signed 32-bit integer: a larger value fires immediately
export const MAX_TIMEOUT_MS = 2_147_483_647;
