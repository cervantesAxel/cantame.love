import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ok, renderWithQuery } from "@/test/helpers";
import { OwnSongsPanel } from "./own-songs-panel";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const fetchMock = vi.fn<typeof fetch>();

const found = { provider: "ITUNES", externalId: "900", title: "Mi Gente", artist: "J Balvin", artworkUrl: null, previewUrl: null };
const mine = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    id: `s${i}`,
    song: { provider: "ITUNES", externalId: String(100 + i), title: `Canción ${i}`, artist: "Artista", thumbnailUrl: null },
    status: "VISIBLE",
    createdAt: "2026-12-26T10:00:00Z",
  }));
const page = (items: unknown[]) => ok(items, { pagination: { type: "cursor", limit: 20, hasNextPage: false, nextCursor: null, currentCursor: null } });

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

function serve(songs: unknown[]) {
  fetchMock.mockImplementation(async (url, init) => {
    const target = String(url);
    if (target.includes("/songs/search")) return ok([found]);
    if (target.endsWith("/portraits/me/ana-1/songs") && init?.method === "POST") return ok({ id: "new" }, {});
    if (target.includes("/portraits/me/ana-1/songs/") && init?.method === "DELETE") return new Response(null, { status: 204 });
    if (target.includes("/portraits/me/ana-1/songs")) return page(songs);
    throw new Error(`unexpected request ${init?.method ?? "GET"} ${target}`);
  });
}

describe("OwnSongsPanel", () => {
  it("lists the songs of the owner and how many of the limit they use", async () => {
    serve(mine(2));
    renderWithQuery(<OwnSongsPanel slug="ana-1" locked={false} />);

    expect(await screen.findByText("Canción 0")).toBeInTheDocument();
    expect(screen.getByText("Canción 1")).toBeInTheDocument();
    expect(screen.getByText("2 de 5")).toBeInTheDocument();
  });

  it("asks for the own songs of the portrait, not the ones others sent", async () => {
    serve(mine(1));
    renderWithQuery(<OwnSongsPanel slug="ana-1" locked={false} />);
    await screen.findByText("Canción 0");

    const list = fetchMock.mock.calls.map(([url]) => String(url)).find((url) => url.includes("author="))!;
    expect(list).toContain("author=SELF");
  });

  it("sends only the id of the song: the server decides title, artist and cover", async () => {
    serve(mine(1));
    const user = userEvent.setup();
    renderWithQuery(<OwnSongsPanel slug="ana-1" locked={false} />);
    await screen.findByText("Canción 0");

    await user.type(screen.getByLabelText("Buscar una canción"), "balvin");
    await user.click(await screen.findByRole("button", { name: "Agregar" }, { timeout: 2000 }));

    await waitFor(() => expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(true));
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === "POST")!;
    expect(String(post[0])).toBe("/api/v1/portraits/me/ana-1/songs");
    expect(JSON.parse(String(post[1]?.body))).toEqual({ externalId: "900" });

    expect(screen.getByLabelText("Buscar una canción")).toHaveValue("");
  });

  it("does not offer a song that is already among the picks", async () => {
    serve([{ ...mine(1)[0], song: { ...mine(1)[0]!.song, externalId: "900", title: "Mi Gente" } }]);
    const user = userEvent.setup();
    renderWithQuery(<OwnSongsPanel slug="ana-1" locked={false} />);
    await screen.findByText("1 de 5");

    await user.type(screen.getByLabelText("Buscar una canción"), "balvin");

    expect(await screen.findByRole("button", { name: "Agregada" }, { timeout: 2000 })).toBeDisabled();
  });

  it("says so and stops offering songs when the limit is reached", async () => {
    serve(mine(5));
    const user = userEvent.setup();
    renderWithQuery(<OwnSongsPanel slug="ana-1" locked={false} />);
    await screen.findByText("5 de 5");

    expect(screen.getByText(/Llegaste al máximo/)).toBeInTheDocument();
    await user.type(screen.getByLabelText("Buscar una canción"), "balvin");
    expect(await screen.findByRole("button", { name: "Agregar" }, { timeout: 2000 })).toBeDisabled();
  });

  it("removes a song with its own button", async () => {
    serve(mine(2));
    const user = userEvent.setup();
    renderWithQuery(<OwnSongsPanel slug="ana-1" locked={false} />);
    await screen.findByText("Canción 1");

    await user.click(screen.getByRole("button", { name: "Quitar Canción 1" }));

    await waitFor(() => expect(fetchMock.mock.calls.some(([, init]) => init?.method === "DELETE")).toBe(true));
    const del = fetchMock.mock.calls.find(([, init]) => init?.method === "DELETE")!;
    expect(String(del[0])).toBe("/api/v1/portraits/me/ana-1/songs/s1");
  });

  it("shows an archived portrait as it is: no search, nothing to remove", async () => {
    serve(mine(2));
    renderWithQuery(<OwnSongsPanel slug="ana-1" locked />);

    expect(await screen.findByText("Canción 0")).toBeInTheDocument();
    expect(screen.queryByLabelText("Buscar una canción")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Quitar/ })).not.toBeInTheDocument();
  });
});
