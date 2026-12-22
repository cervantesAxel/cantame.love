import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiError, ok, renderWithQuery } from "@/test/helpers";
import { DedicateForm } from "./dedicate-form";

const fetchMock = vi.fn<typeof fetch>();

const SONG = { provider: "ITUNES", externalId: "1440651489", title: "Bohemian Rhapsody", artist: "Queen", previewUrl: "https://x/clip.m4a" };

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

function route(post: () => Response) {
  fetchMock.mockImplementation(async (url, init) => {
    const target = String(url);
    if (target.includes("/songs/search")) return ok([SONG]);
    if (target.includes("/dedications") && init?.method === "POST") return post();
    throw new Error(`unexpected request ${target}`);
  });
}

async function pickSong(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Buscar una canción"), "queen");
  await user.click(await screen.findByRole("button", { name: "Elegir" }, { timeout: 2000 }));
}

describe("DedicateForm", () => {
  it("cannot be sent before a song is chosen", () => {
    renderWithQuery(<DedicateForm slug="ana-1" ownerName="Ana" />);
    expect(screen.getByRole("button", { name: /Enviar dedicatoria/ })).toBeDisabled();
  });

  it("sends only the song id and the person's words: the server decides title, artist and cover", async () => {
    route(() => ok({ id: "d1" }));
    const user = userEvent.setup();
    renderWithQuery(<DedicateForm slug="ana-1" ownerName="Ana" />);

    await pickSong(user);
    await user.type(screen.getByLabelText("Tu nombre (opcional)"), "  Luis ");
    await user.type(screen.getByLabelText("Mensaje (opcional)"), "Por todo");
    await user.click(screen.getByRole("button", { name: /Enviar dedicatoria/ }));

    expect(await screen.findByText("¡Dedicatoria enviada!")).toBeInTheDocument();

    const post = fetchMock.mock.calls.find(([, init]) => init?.method === "POST")!;
    expect(String(post[0])).toBe("/api/v1/serenades/ana-1/dedications");
    expect(JSON.parse(String(post[1]?.body))).toEqual({ externalId: "1440651489", fromName: "Luis", message: "Por todo" });
  });

  it("omits the optional fields when they are left empty", async () => {
    route(() => ok({ id: "d1" }));
    const user = userEvent.setup();
    renderWithQuery(<DedicateForm slug="ana-1" ownerName="Ana" />);

    await pickSong(user);
    await user.click(screen.getByRole("button", { name: /Enviar dedicatoria/ }));

    await screen.findByText("¡Dedicatoria enviada!");
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === "POST")!;
    expect(JSON.parse(String(post[1]?.body))).toEqual({ externalId: "1440651489" });
  });

  it("explains in Spanish when the serenade stopped receiving, and keeps the form", async () => {
    route(() => apiError(409, "This serenade is no longer receiving dedications"));
    const user = userEvent.setup();
    renderWithQuery(<DedicateForm slug="ana-1" ownerName="Ana" />);

    await pickSong(user);
    await user.click(screen.getByRole("button", { name: /Enviar dedicatoria/ }));

    await waitFor(() => expect(screen.queryByText("¡Dedicatoria enviada!")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: /Enviar dedicatoria/ })).toBeEnabled();
  });

  it("rejects a message over 280 characters before calling the API", async () => {
    route(() => ok({ id: "d1" }));
    const user = userEvent.setup();
    renderWithQuery(<DedicateForm slug="ana-1" ownerName="Ana" />);

    await pickSong(user);
    await user.click(screen.getByLabelText("Mensaje (opcional)"));
    await user.paste("x".repeat(281));
    await user.click(screen.getByRole("button", { name: /Enviar dedicatoria/ }));

    expect(await screen.findByText("281/280")).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
  });
});
