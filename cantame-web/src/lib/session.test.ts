import { QueryClient } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiError, ok } from "@/test/helpers";
import { loadUserOrNull } from "./session";

const fetchMock = vi.fn<typeof fetch>();
const USER = { id: "u1", email: "a@b.c", displayName: "Ana", timezone: "America/Mexico_City" };

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe("loadUserOrNull", () => {
  it("returns the logged-in user", async () => {
    fetchMock.mockImplementation(async () => ok(USER));
    await expect(loadUserOrNull(new QueryClient())).resolves.toEqual(USER);
  });

  it("returns null when nobody is logged in", async () => {
    fetchMock.mockImplementation(async () => apiError(401, "Invalid token"));
    await expect(loadUserOrNull(new QueryClient())).resolves.toBeNull();
  });

  it("returns null instead of throwing when the API is down, so public pages still render", async () => {
    fetchMock.mockImplementation(async () => new Response("Bad gateway", { status: 502 }));
    await expect(loadUserOrNull(new QueryClient())).resolves.toBeNull();

    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(loadUserOrNull(new QueryClient())).resolves.toBeNull();
  });
});
