const KEY = "cantame:post-login-redirect";

/** Only same-site paths: anything else would turn the login into an open redirect */
export function isSafeRedirect(path: unknown): path is string {
  return typeof path === "string" && path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\");
}

/**
 * The Google round trip ends at the page the API chooses, so where the person was going has to be
 * remembered here and picked up once the session exists.
 */
export function rememberRedirect(path: unknown): void {
  if (isSafeRedirect(path)) window.sessionStorage.setItem(KEY, path);
}

export function consumeRedirect(): string | null {
  const stored = window.sessionStorage.getItem(KEY);
  window.sessionStorage.removeItem(KEY);
  return isSafeRedirect(stored) ? stored : null;
}
