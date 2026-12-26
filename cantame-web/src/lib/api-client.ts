import type { ApiSuccess, CursorPagination, OffsetPagination, Page, Pagination } from "@/types/api";
import { API_BASE } from "./env";
import { HttpError, NetworkError } from "./http-error";

type QueryValue = string | number | boolean | null | undefined;

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, QueryValue>;
  signal?: AbortSignal;
};

type ApiResult<T> = { data: T; pagination?: Pagination };

// A 401 on these must not trigger a refresh: they are the ones that create or end the session
const NO_REFRESH_PATHS = new Set(["/auth/refresh", "/auth/logout", "/auth/register"]);

const sessionLostListeners = new Set<() => void>();

/** Called when a request got a 401 and the session could not be refreshed */
export function onSessionLost(listener: () => void): () => void {
  sessionLostListeners.add(listener);
  return () => sessionLostListeners.delete(listener);
}

let refreshing: Promise<boolean> | null = null;

/**
 * One refresh at a time: when several requests expire together they all wait for the same call.
 * The refresh token rotates, so two parallel refreshes would make the second one look like a reuse
 * and revoke the whole session.
 */
export function refreshSession(): Promise<boolean> {
  refreshing ??= performRefresh().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function performRefresh(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/auth/refresh`, { method: "POST", credentials: "include" });
    return response.ok;
  } catch {
    return false;
  }
}

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== null && value !== undefined && value !== "") params.set(key, String(value));
  }
  const queryString = params.toString();
  return `${API_BASE}${path}${queryString ? `?${queryString}` : ""}`;
}

async function send(path: string, options: RequestOptions): Promise<Response> {
  const hasBody = options.body !== undefined;
  try {
    return await fetch(buildUrl(path, options.query), {
      method: options.method ?? "GET",
      credentials: "include",
      headers: hasBody ? { "Content-Type": "application/json", Accept: "application/json" } : { Accept: "application/json" },
      body: hasBody ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new NetworkError();
  }
}

function notifySessionLost() {
  for (const listener of sessionLostListeners) listener();
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<ApiResult<T>> {
  let response = await send(path, options);

  if (response.status === 401 && !NO_REFRESH_PATHS.has(path)) {
    const refreshed = await refreshSession();
    if (refreshed) response = await send(path, options);
    if (!refreshed || response.status === 401) notifySessionLost();
  }

  if (!response.ok) throw await HttpError.fromResponse(response);
  if (response.status === 204) return { data: undefined as T };

  const body = (await response.json()) as ApiSuccess<T>;
  return { data: body.data, pagination: body.pagination };
}

export async function apiGet<T>(path: string, query?: Record<string, QueryValue>, signal?: AbortSignal): Promise<T> {
  return (await apiRequest<T>(path, { query, signal })).data;
}

export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  return (await apiRequest<T>(path, { method: "POST", body })).data;
}

export async function apiPatch<T>(path: string, body?: unknown): Promise<T> {
  return (await apiRequest<T>(path, { method: "PATCH", body })).data;
}

export async function apiDelete(path: string): Promise<void> {
  await apiRequest<void>(path, { method: "DELETE" });
}

export async function apiGetCursorPage<T>(
  path: string,
  query: Record<string, QueryValue>,
  signal?: AbortSignal,
): Promise<Page<T, CursorPagination>> {
  const { data, pagination } = await apiRequest<T[]>(path, { query, signal });
  return { items: data, pagination: pagination as CursorPagination };
}

export async function apiGetOffsetPage<T>(
  path: string,
  query: Record<string, QueryValue>,
  signal?: AbortSignal,
): Promise<Page<T, OffsetPagination>> {
  const { data, pagination } = await apiRequest<T[]>(path, { query, signal });
  return { items: data, pagination: pagination as OffsetPagination };
}
