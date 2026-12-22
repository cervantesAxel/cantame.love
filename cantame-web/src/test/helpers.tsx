import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

export function ok<T>(data: T, extra: Record<string, unknown> = {}): Response {
  return jsonResponse({ success: true, data, timestamp: "2026-02-01T00:00:00Z", ...extra });
}

export function apiError(status: number, message: string | string[]): Response {
  return jsonResponse({ success: false, statusCode: status, message, timestamp: "2026-02-01T00:00:00Z", path: "/x" }, status);
}

export function renderWithQuery(ui: ReactElement) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return { queryClient, ...render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>) };
}
