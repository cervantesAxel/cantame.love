export const API_BASE = (import.meta.env.VITE_API_BASE ?? "/api/v1").replace(/\/+$/, "");

// Full-page navigation, not fetch: the API answers the Google login with redirects
export const GOOGLE_LOGIN_URL = `${(import.meta.env.VITE_API_ORIGIN ?? "").replace(/\/+$/, "")}/oauth2/authorization/google`;

export const HEART_SITE_URL = "https://corazonmio.love";
