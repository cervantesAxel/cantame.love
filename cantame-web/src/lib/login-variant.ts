import { isSafeRedirect } from "./redirect";

/** What the person is coming to do, which decides what the login says and shows */
export type LoginVariant = "mariachi" | "serenade" | "default";

/**
 * The destination the person was sent from (the `redirect` of the login) tells which of the two things they want:
 * a path of the mariachi, or their serenade. Anything else, including a destination that is not a path of this site,
 * gets the general screen.
 */
export function loginVariant(destination: unknown): LoginVariant {
  if (!isSafeRedirect(destination)) return "default";
  if (/^\/mariachi(?:[/?#]|$)/.test(destination)) return "mariachi";
  if (/^\/dashboard(?:[/?#]|$)/.test(destination)) return "serenade";
  return "default";
}
