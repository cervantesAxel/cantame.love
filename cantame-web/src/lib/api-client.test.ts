import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiGet, apiGetCursorPage, apiPost, apiRequest, onSessionLost } from "@/lib/api-client";
import { HttpError, NetworkError } from "@/lib/http-error";
import { apiError, ok } from "@/test/helpers";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

function calls(path: string) {
  return fetchMock.mock.calls.filter(([url]) => String(url).includes(path));
}

describe("apiClient", () => {
  it("unwraps the envelope and keeps the pagination", async () => {
    fetchMock.mockImplementation(async () =>
      ok([{ id: 1 }], { pagination: { type: "cursor", limit: 20, hasNextPage: true, nextCursor: "abc", currentCursor: null } }),
    );

    const page = await apiGetCursorPage<{ id: number }>("/x", { limit: 20 });

    expect(page.items).toEqual([{ id: 1 }]);
    expect(page.pagination.nextCursor).toBe("abc");
  });

  it("sends cookies, drops empty query values and encodes the rest", async () => {
    fetchMock.mockImplementation(async () => ok(null));

    await apiGet("/songs/search", { q: "a b&c", limit: 5, after: undefined, empty: "" });

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toBe("/api/v1/songs/search?q=a+b%26c&limit=5");
    expect(init?.credentials).toBe("include");
  });

  it("returns undefined for a 204", async () => {
    fetchMock.mockImplementation(async () => new Response(null, { status: 204 }));
    await expect(apiPost("/auth/logout")).resolves.toBeUndefined();
  });

  it("turns an API error into an HttpError with its messages", async () => {
    fetchMock.mockImplementation(async () => apiError(400, ["fromName size must be between 0 and 50", "message too long"]));

    const error = await apiGet("/x").catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(HttpError);
    expect((error as HttpError).status).toBe(400);
    expect((error as HttpError).messages).toHaveLength(2);
  });

  it("copes with an error body that is not JSON", async () => {
    fetchMock.mockImplementation(async () => new Response("<html>Bad gateway</html>", { status: 502 }));

    const error = (await apiGet("/x").catch((caught: unknown) => caught)) as HttpError;

    expect(error.status).toBe(502);
    expect(error.messages).toEqual([]);
  });

  it("reports a request that never got an answer as a NetworkError", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(apiGet("/x")).rejects.toBeInstanceOf(NetworkError);
  });

  describe("session refresh", () => {
    it("refreshes once and retries the request", async () => {
      let expired = true;
      fetchMock.mockImplementation(async (url) => {
        if (String(url).includes("/auth/refresh")) {
          expired = false;
          return new Response(null, { status: 204 });
        }
        return expired ? apiError(401, "Invalid token") : ok({ id: "u1" });
      });

      await expect(apiGet("/users/me")).resolves.toEqual({ id: "u1" });
      expect(calls("/auth/refresh")).toHaveLength(1);
      expect(calls("/users/me")).toHaveLength(2);
    });

    it("lets simultaneous expired requests share a single refresh", async () => {
      let expired = true;
      fetchMock.mockImplementation(async (url) => {
        if (String(url).includes("/auth/refresh")) {
          await new Promise((resolve) => setTimeout(resolve, 10));
          expired = false;
          return new Response(null, { status: 204 });
        }
        return expired ? apiError(401, "Invalid token") : ok("fine");
      });

      const results = await Promise.all([apiGet("/a"), apiGet("/b"), apiGet("/c")]);

      expect(results).toEqual(["fine", "fine", "fine"]);
      // The refresh token rotates: a second parallel refresh would look like a stolen token being replayed
      expect(calls("/auth/refresh")).toHaveLength(1);
    });

    it("announces a lost session when the refresh fails", async () => {
      fetchMock.mockImplementation(async (url) =>
        String(url).includes("/auth/refresh") ? apiError(401, "Invalid token") : apiError(401, "Invalid token"),
      );
      const lost = vi.fn();
      const stop = onSessionLost(lost);

      await expect(apiGet("/users/me")).rejects.toMatchObject({ status: 401 });

      expect(lost).toHaveBeenCalledTimes(1);
      stop();
    });

    it("retries only once when the request is still unauthorized after a good refresh", async () => {
      fetchMock.mockImplementation(async (url) =>
        String(url).includes("/auth/refresh") ? new Response(null, { status: 204 }) : apiError(401, "Invalid token"),
      );
      const stop = onSessionLost(() => undefined);

      await expect(apiGet("/users/me")).rejects.toMatchObject({ status: 401 });

      expect(calls("/users/me")).toHaveLength(2);
      expect(calls("/auth/refresh")).toHaveLength(1);
      stop();
    });

    it("never tries to refresh the refresh itself, nor logout or register", async () => {
      fetchMock.mockImplementation(async () => apiError(401, "Invalid token"));

      for (const path of ["/auth/refresh", "/auth/logout", "/auth/register"]) {
        await expect(apiRequest(path, { method: "POST" })).rejects.toMatchObject({ status: 401 });
      }

      expect(calls("/auth/refresh")).toHaveLength(1); // the request to /auth/refresh above, nothing more
    });

    it("does not refresh for errors other than 401", async () => {
      fetchMock.mockImplementation(async () => apiError(403, "The dedications stay sealed until the serenade opens"));
      await expect(apiGet("/serenades/x/dedications")).rejects.toMatchObject({ status: 403 });
      expect(calls("/auth/refresh")).toHaveLength(0);
    });
  });
});
