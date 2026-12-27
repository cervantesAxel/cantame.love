import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiError, ok, renderWithQuery } from "@/test/helpers";
import type { Portrait } from "@/types/portrait";
import { PortraitDraft } from "./portrait-draft";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const navigate = vi.fn();
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => navigate }));

const fetchMock = vi.fn<typeof fetch>();

const look = { headAccessory: null, shirt: "shirt.tee-white", outerwear: null, bottom: "bottom.jeans", shoes: "shoes.sneakers", bodyAccessory: "body_accessory.guitar", tone: "tone.medium" };
const draft = (songCount: number): Portrait => ({
  id: "p1",
  slug: "ana-1",
  url: "https://x/retrato/ana-1",
  status: "DRAFT",
  visibility: "NONE",
  createdAt: "2026-12-20T10:00:00Z",
  sealedAt: null,
  archivedAt: null,
  self: { look: songCount ? look : null, songCount, stored: null, current: null },
  others: { look: null, songCount: 0, stored: null, current: null },
});
const mine = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    id: `s${i}`,
    song: { provider: "ITUNES", externalId: String(100 + i), title: `Canción ${i}`, artist: "Artista", thumbnailUrl: null },
    status: "VISIBLE",
    createdAt: "2026-12-26T10:00:00Z",
  }));
const page = (items: unknown[]) => ok(items, { pagination: { type: "cursor", limit: 20, hasNextPage: false, nextCursor: null, currentCursor: null } });

/** The API as the draft sees it: its songs, and the two ways out */
function serve(songs: number, over: { seal?: () => Response; discard?: () => Response } = {}) {
  fetchMock.mockImplementation(async (url, init) => {
    const target = String(url);
    const method = init?.method ?? "GET";
    if (target.endsWith("/portraits/me/ana-1/seal") && method === "POST") return (over.seal ?? (() => ok({ ...draft(songs), status: "ACTIVE" })))();
    if (target.endsWith("/portraits/me/ana-1") && method === "DELETE") return (over.discard ?? (() => new Response(null, { status: 204 })))();
    if (target.includes("/portraits/me/ana-1/songs")) return page(mine(songs));
    throw new Error(`unexpected request ${method} ${target}`);
  });
}

const calls = (method: string, suffix: string) =>
  fetchMock.mock.calls.filter(([url, init]) => String(url).endsWith(suffix) && (init?.method ?? "GET") === method);

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("PortraitDraft", () => {
  it("shows the figure, the songs to dress it and how far along it is", async () => {
    serve(2);
    renderWithQuery(<PortraitDraft portrait={draft(2)} />);

    expect(screen.getByRole("img", { name: "Lo que armé yo" })).toBeInTheDocument();
    expect(screen.getByText("2 de 5 canciones")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Tus canciones" })).toHaveAttribute("aria-valuenow", "2");
    expect(await screen.findByText("Canción 0")).toBeInTheDocument();
    expect(screen.getByLabelText("Buscar una canción")).toBeInTheDocument();
  });

  it("cannot be created without a song, and says why instead of just being grey", async () => {
    serve(0);
    renderWithQuery(<PortraitDraft portrait={draft(0)} />);

    const button = screen.getByRole("button", { name: "Crear mi mariachi" });
    expect(button).toBeDisabled();
    expect(button).toHaveAccessibleDescription("Elige al menos una canción para crearlo.");
    expect(screen.getByText("Sin canciones todavía")).toBeInTheDocument();
  });

  it("asks before creating it, and going back asks nothing of the API", async () => {
    serve(2);
    renderWithQuery(<PortraitDraft portrait={draft(2)} />);

    await userEvent.click(screen.getByRole("button", { name: "Crear mi mariachi" }));
    const dialog = await screen.findByRole("dialog", { name: "¿Crear tu mariachi?" });
    expect(dialog).toHaveTextContent("ya no podrás cambiarlas");

    await userEvent.click(screen.getByRole("button", { name: "Seguir armando" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(calls("POST", "/seal")).toHaveLength(0);
  });

  it("creates it once the person confirms, and tells them", async () => {
    serve(2);
    const { queryClient } = renderWithQuery(<PortraitDraft portrait={draft(2)} />);

    await userEvent.click(screen.getByRole("button", { name: "Crear mi mariachi" }));
    await userEvent.click(await screen.findByRole("button", { name: "Sí, crearlo" }));

    await waitFor(() => expect(toast.success).toHaveBeenCalledWith("Tu mariachi quedó creado"));
    expect(calls("POST", "/seal")).toHaveLength(1);
    // the page reads what the API answered, so it turns into the editor without asking again
    expect(queryClient.getQueryData<Portrait>(["portraits", "detail", "ana-1"])?.status).toBe("ACTIVE");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("explains in Spanish when the API refuses, and closes the question", async () => {
    serve(1, { seal: () => apiError(409, "Add at least 1 song before creating the portrait") });
    renderWithQuery(<PortraitDraft portrait={draft(1)} />);

    await userEvent.click(screen.getByRole("button", { name: "Crear mi mariachi" }));
    await userEvent.click(await screen.findByRole("button", { name: "Sí, crearlo" }));

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(expect.stringContaining("al menos una canción")));
    expect(toast.success).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("discards the draft after asking, and goes back to the list", async () => {
    serve(2);
    renderWithQuery(<PortraitDraft portrait={draft(2)} />);

    await userEvent.click(screen.getByRole("button", { name: "Descartar borrador" }));
    expect(await screen.findByRole("dialog", { name: "¿Descartar este borrador?" })).toHaveTextContent("Se borra con sus canciones");
    expect(calls("DELETE", "/portraits/me/ana-1")).toHaveLength(0);

    await userEvent.click(screen.getByRole("button", { name: "Sí, descartarlo" }));

    await waitFor(() => expect(navigate).toHaveBeenCalledWith({ to: "/mariachi" }));
    expect(calls("DELETE", "/portraits/me/ana-1")).toHaveLength(1);
    expect(toast.success).toHaveBeenCalledWith("Borrador descartado");
  });

  it("stays where it is when discarding fails", async () => {
    serve(2, { discard: () => apiError(409, "Only a portrait that has not been created yet can be discarded; archive the others") });
    renderWithQuery(<PortraitDraft portrait={draft(2)} />);

    await userEvent.click(screen.getByRole("button", { name: "Descartar borrador" }));
    await userEvent.click(await screen.findByRole("button", { name: "Sí, descartarlo" }));

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(navigate).not.toHaveBeenCalled();
  });
});
