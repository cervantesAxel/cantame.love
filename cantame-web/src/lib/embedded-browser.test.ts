import { describe, expect, it } from "vitest";
import { embeddedApp, isEmbeddedBrowser } from "./embedded-browser";

const INSIDE = {
  "Instagram on iPhone":
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21E219 Instagram 345.0.0.31.108 (iPhone15,2; iOS 17_4; es_MX; es; scale=3.00; 1170x2532; 640987541)",
  "Instagram on Android":
    "Mozilla/5.0 (Linux; Android 14; Pixel 7 Build/UQ1A.240205.002; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/122.0.6261.119 Mobile Safari/537.36 Instagram 345.0.0.36.101 Android (34/14; 420dpi; 1080x2400; Google/google; Pixel 7; panther; es_MX; 640987541)",
  "Facebook on iPhone":
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21E219 [FBAN/FBIOS;FBAV/450.0.0.38.108;FBBV/565017421;FBDV/iPhone15,2;FBMD/iPhone;FBSN/iOS;FBSV/17.4;FBSS/3;FBID/phone;FBLC/es_LA]",
  "Facebook on Android":
    "Mozilla/5.0 (Linux; Android 13; SM-S911B Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/122.0.6261.119 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/450.0.0.38.108;]",
  "TikTok on Android":
    "Mozilla/5.0 (Linux; Android 13; SM-A546E Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/121.0.6167.178 Mobile Safari/537.36 trill_330000 JsSdk/1.0 NetType/WIFI Channel/googleplay AppName/musical_ly app_version/33.0.0 BytedanceWebview/d8a21c6",
  "an Android app with a plain WebView":
    "Mozilla/5.0 (Linux; Android 12; moto g(60) Build/S1SR32.38-130-6-7; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.230 Mobile Safari/537.36",
  "an iPhone app with a plain WebView":
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148",
} as const;

const OUTSIDE = {
  "Safari on iPhone":
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1",
  "Chrome on iPhone":
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/122.0.6261.89 Mobile/15E148 Safari/604.1",
  "Firefox on iPhone":
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/123.0 Mobile/15E148 Safari/605.1.15",
  "Chrome on Android":
    "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.6261.119 Mobile Safari/537.36",
  "Samsung Internet":
    "Mozilla/5.0 (Linux; Android 14; SAMSUNG SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/24.0 Chrome/117.0.0.0 Mobile Safari/537.36",
  "Chrome on a computer":
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
  "Safari on a Mac":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15",
  "Firefox on a computer": "Mozilla/5.0 (X11; Linux x86_64; rv:123.0) Gecko/20100101 Firefox/123.0",
} as const;

describe("isEmbeddedBrowser", () => {
  it.each(Object.entries(INSIDE))("knows %s is the browser of another app", (_name, userAgent) => {
    expect(isEmbeddedBrowser(userAgent)).toBe(true);
  });

  it.each(Object.entries(OUTSIDE))("lets %s sign in", (_name, userAgent) => {
    expect(isEmbeddedBrowser(userAgent)).toBe(false);
  });

  it("does not fail without a user agent", () => {
    expect(isEmbeddedBrowser("")).toBe(false);
  });
});

describe("embeddedApp", () => {
  it.each([
    ["Instagram on iPhone", "instagram"],
    ["Instagram on Android", "instagram"],
    ["Facebook on iPhone", "facebook"],
    ["Facebook on Android", "facebook"],
    ["TikTok on Android", "tiktok"],
  ] as const)("names %s", (name, app) => {
    expect(embeddedApp(INSIDE[name])).toBe(app);
  });

  it.each(["an Android app with a plain WebView", "an iPhone app with a plain WebView"] as const)(
    "does not guess the app of %s: the notice names the three",
    (name) => {
      expect(embeddedApp(INSIDE[name])).toBeNull();
    },
  );

  it.each(Object.entries(OUTSIDE))("names nothing for %s, a real browser", (_name, userAgent) => {
    expect(embeddedApp(userAgent)).toBeNull();
  });

  it("does not fail without a user agent", () => {
    expect(embeddedApp("")).toBeNull();
  });
});
