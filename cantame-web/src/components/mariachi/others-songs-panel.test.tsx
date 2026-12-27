import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ok, renderWithQuery } from "@/test/helpers";
import { OthersSongsPanel } from "./others-songs-panel";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const fetchMock = vi.fn<typeof fetch>();

const sent = [
  { id: "a", song: { provider: "ITUNES", externalId: "1", title: "Ella Baila Sola", artist: "Peso Pluma", thumbnailUrl: null }, status: "VISIBLE", createdAt: "2026-12-26T10:00:00Z" },
  { id: "b", song: { provider: "ITUNES", externalId: "2", title: "El Rey", artist: "Vicente Fernández", thumbnailUrl: null }, status: "HIDDEN", createdAt: "2026-12-26T10:01:00Z" },
];

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockImplementation(async (url, init) => {
    const target = String(url);
    if (target.includes("/visibility") && init?.method === "PATCH") return ok({ ...sent[0], status: "HIDDEN" });
    if (target.includes("/songs")) {
      return ok(sent, { pagination: { type: "cursor", limit: 20, hasNextPage: false, nextCursor: null, currentCursor: null } });
    }
    throw new Error(`unexpected request ${target}`);
  });
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe("OthersSongsPanel", () => {
  it("asks for what others sent", async () => {
    renderWithQuery(<OthersSongsPanel slug="ana-1" locked={false} />);
    await screen.findByText("Ella Baila Sola");

    expect(String(fetchMock.mock.calls[0]?.[0])).toContain("author=OTHERS");
  });

  it("says what each button does: hide a song that counts, count again one that is hidden", async () => {
    renderWithQuery(<OthersSongsPanel slug="ana-1" locked={false} />);
    await screen.findByText("Ella Baila Sola");

    expect(screen.getByRole("button", { name: "Ocultar Ella Baila Sola" })).toHaveTextContent("Ocultar");
    expect(screen.getByRole("button", { name: "Volver a contar El Rey" })).toHaveTextContent("Volver a contar");
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });

  it("hides a song with its button", async () => {
    const user = userEvent.setup();
    renderWithQuery(<OthersSongsPanel slug="ana-1" locked={false} />);
    await screen.findByText("Ella Baila Sola");

    await user.click(screen.getByRole("button", { name: "Ocultar Ella Baila Sola" }));

    await waitFor(() => expect(fetchMock.mock.calls.some(([, init]) => init?.method === "PATCH")).toBe(true));
    const patch = fetchMock.mock.calls.find(([, init]) => init?.method === "PATCH")!;
    expect(String(patch[0])).toBe("/api/v1/portraits/me/ana-1/songs/a/visibility");
    expect(JSON.parse(String(patch[1]?.body))).toEqual({ status: "HIDDEN" });
  });

  it("cannot be moderated once the portrait is archived: no buttons at all", async () => {
    renderWithQuery(<OthersSongsPanel slug="ana-1" locked />);
    await screen.findByText("Ella Baila Sola");

    expect(screen.queryByRole("button", { name: /Ocultar|Volver a contar/ })).not.toBeInTheDocument();
  });

  describe("with nothing sent", () => {
    const empty = { type: "cursor", limit: 20, hasNextPage: false, nextCursor: null, currentCursor: null };
    beforeEach(() => fetchMock.mockImplementation(async () => ok([], { pagination: empty })));

    it("invites to share the link while the portrait still receives", async () => {
      renderWithQuery(<OthersSongsPanel slug="ana-1" locked={false} />);
      expect(await screen.findByText("Todavía nadie te ha mandado canciones. Comparte tu enlace.")).toBeInTheDocument();
    });

    it("says nobody sent any, without a word of waiting or sharing, once it is finished", async () => {
      renderWithQuery(<OthersSongsPanel slug="ana-1" locked />);
      expect(await screen.findByText("Nadie mandó canciones.")).toBeInTheDocument();
      expect(screen.queryByText(/Todavía|Comparte/)).not.toBeInTheDocument();
    });
  });
});
