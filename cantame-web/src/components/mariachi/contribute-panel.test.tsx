import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiError, ok, renderWithQuery } from "@/test/helpers";
import { ContributePanel } from "./contribute-panel";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const fetchMock = vi.fn<typeof fetch>();
const found = { provider: "ITUNES", externalId: "900", title: "Mi Gente", artist: "J Balvin", artworkUrl: null, previewUrl: null };
const publicPortrait = { slug: "ana-1", ownerName: "Ana", status: "ACTIVE", acceptsSongs: true, youContributed: true, self: null, others: null };

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  fetchMock.mockReset();
  vi.mocked(toast.error).mockReset();
  vi.unstubAllGlobals();
});

function serve(post: () => Response) {
  fetchMock.mockImplementation(async (url, init) => {
    const target = String(url);
    if (target.includes("/songs/search")) return ok([found]);
    if (target.endsWith("/portraits/ana-1/songs") && init?.method === "POST") return post();
    throw new Error(`unexpected request ${target}`);
  });
}

async function search(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Buscar una canción"), "balvin");
  return screen.findByRole("button", { name: "Mandar" }, { timeout: 2000 });
}

describe("ContributePanel", () => {
  it("sends only the id of the song, to the public route of the portrait", async () => {
    serve(() => ok(publicPortrait));
    const user = userEvent.setup();
    renderWithQuery(<ContributePanel slug="ana-1" ownerName="Ana" youContributed={false} />);

    await user.click(await search(user));

    await waitFor(() => expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(true));
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === "POST")!;
    expect(String(post[0])).toBe("/api/v1/portraits/ana-1/songs");
    expect(JSON.parse(String(post[1]?.body))).toEqual({ externalId: "900" });
  });

  it("empties the search once a song is sent, and keeps the typing going in the same box", async () => {
    serve(() => ok(publicPortrait));
    const user = userEvent.setup();
    renderWithQuery(<ContributePanel slug="ana-1" ownerName="Ana" youContributed={false} />);

    await user.click(await search(user));

    const box = screen.getByLabelText("Buscar una canción");
    expect(box).toHaveValue("");
    expect(box).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Mandar" })).not.toBeInTheDocument();
  });

  it("marks a sent song so it is not sent twice, even if it is searched again", async () => {
    serve(() => ok(publicPortrait));
    const user = userEvent.setup();
    renderWithQuery(<ContributePanel slug="ana-1" ownerName="Ana" youContributed={false} />);

    await user.click(await search(user));
    await user.type(screen.getByLabelText("Buscar una canción"), "balvin");

    const sent = await screen.findByRole("button", { name: "Enviada" }, { timeout: 2000 });
    expect(sent).toBeDisabled();
  });

  it("thanks a visitor who already sent songs, and lets them send more", () => {
    renderWithQuery(<ContributePanel slug="ana-1" ownerName="Ana" youContributed />);

    expect(screen.getByText("¡Gracias! Tu canción ya viste al mariachi de Ana.")).toBeInTheDocument();
    expect(screen.getByLabelText("Buscar una canción")).toBeInTheDocument();
  });

  it("says who decides what comes next when the owner shows neither mariachi", () => {
    renderWithQuery(<ContributePanel slug="ana-1" ownerName="Ana" youContributed hidden />);

    expect(screen.getByText("Ana decide si muestra cómo quedó. Si quieres, manda otra.")).toBeInTheDocument();
    expect(screen.queryByText("Si quieres, manda otra.")).not.toBeInTheDocument();
  });

  it("does not thank someone who has not sent anything", () => {
    renderWithQuery(<ContributePanel slug="ana-1" ownerName="Ana" youContributed={false} />);

    expect(screen.queryByText(/¡Gracias!/)).not.toBeInTheDocument();
    expect(screen.getByText(/hasta 3/)).toBeInTheDocument();
  });

  it("tells the visitor when the device reached its limit, in Spanish", async () => {
    serve(() => apiError(409, "You can send at most 3 songs to a portrait"));
    const user = userEvent.setup();
    renderWithQuery(<ContributePanel slug="ana-1" ownerName="Ana" youContributed />);

    await user.click(await search(user));

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Ya mandaste el máximo de canciones a este mariachi. ¡Gracias!"));
    // it was not sent, so searching for it again offers it again
    await user.type(screen.getByLabelText("Buscar una canción"), "balvin");
    expect(await screen.findByRole("button", { name: "Mandar" }, { timeout: 2000 })).toBeEnabled();
  });
});
