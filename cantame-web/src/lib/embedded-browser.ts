/*
 * Google does not let anybody sign in from a browser that lives inside another app (the one of Instagram, Facebook,
 * TikTok...): it answers "Error 403: disallowed_useragent". Those browsers say what they are in their user agent, so
 * the login page can tell the person to open the link in their real browser instead of showing a button that fails.
 */

/* Apps that open links in their own browser, by the word they leave in the user agent */
const APPS = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Messenger|musical_ly|BytedanceWebview|TikTok|Snapchat|\bLine\/|MicroMessenger/i;

/** An Android WebView ends the parentheses of its user agent with "wv" (device names can have parentheses of their own) */
const ANDROID_WEBVIEW = /Android.*?;\s*wv\)/;

/** An iPhone browser always says Safari, even Chrome and Firefox do; a WebView of an app does not */
function isIosWebView(userAgent: string): boolean {
  return /iPhone|iPad|iPod/.test(userAgent) && /AppleWebKit/.test(userAgent) && !/Safari|CriOS|FxiOS|EdgiOS/.test(userAgent);
}

/** The apps the notice can name. Any other embedded browser is told apart only by being one. */
export type EmbeddedApp = "instagram" | "facebook" | "tiktok";

const NAMED_APPS: ReadonlyArray<[EmbeddedApp, RegExp]> = [
  ["instagram", /Instagram/i],
  ["facebook", /FBAN|FBAV|FB_IAB|FBIOS|Messenger/i],
  ["tiktok", /musical_ly|BytedanceWebview|TikTok/i],
];

/** Which of the three apps it is, or null when it is another one or cannot be told (then the notice names the three) */
export function embeddedApp(userAgent: string): EmbeddedApp | null {
  return NAMED_APPS.find(([, pattern]) => pattern.test(userAgent))?.[0] ?? null;
}

/** Whether the page is open inside the browser of another app, where Google refuses the login */
export function isEmbeddedBrowser(userAgent: string): boolean {
  return APPS.test(userAgent) || ANDROID_WEBVIEW.test(userAgent) || isIosWebView(userAgent);
}
