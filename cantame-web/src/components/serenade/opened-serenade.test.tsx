import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ok, renderWithQuery } from "@/test/helpers";
import type { Dedication } from "@/types/dedication";
import type { Serenade } from "@/types/serenade";
import { OpenedSerenade } from "./opened-serenade";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, params }: { children: React.ReactNode; to: string; params?: { slug: string } }) => (
    <a href={to.replace("$slug", params?.slug ?? "")}>{children}</a>
  ),
}));

const fetchMock = vi.fn<typeof fetch>();

const HOUR = 3_600_000;
const serenade = (opensAt: number): Serenade => ({
  id: "se1",
  slug: "ana-abc",
  url: "https://x/serenata/ana-abc",
  title: null,
  description: null,
  status: "CLOSED",
  season: {
    seasonId: "s1",
    slug: "s1",
    startsAt: new Date(opensAt - 900 * HOUR).toISOString(),
    receivingEndsAt: new Date(opensAt - 72 * HOUR).toISOString(),
    opensAt: new Date(opensAt).toISOString(),
  },
  createdAt: new Date(opensAt - 800 * HOUR).toISOString(),
  closedAt: new Date(opensAt).toISOString(),
  dedicationCount: 3,
  covers: [],
});

const dedication = (i: number, patch: Partial<Dedication> = {}): Dedication => ({
  id: `d${i}`,
  song: { provider: "ITUNES", externalId: `${i}`, title: `Canción ${i}`, artist: `Artista ${i}`, thumbnailUrl: null },
  fromName: `Persona ${i}`,
  message: `Mensaje ${i}`,
  status: "VISIBLE",
  createdAt: "2026-12-01T10:00:00Z",
  ...patch,
});

const cursor = { type: "cursor", limit: 20, hasNextPage: false, nextCursor: null, currentCursor: null };

let dedications: Dedication[] = [];
beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockImplementation(async (url, init) => {
    const target = String(url);
    if (target.includes("/serenades/me/dedications")) return ok(dedications, { pagination: cursor });
    if (target.includes("/visibility") && init?.method === "PATCH") return ok(dedications[0]);
    throw new Error(`unexpected request ${target}`);
  });
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

const open = (opensAt = Date.now() + HOUR) => renderWithQuery(<OpenedSerenade serenade={serenade(opensAt)} displayName="Ana María Torres" />);

describe("OpenedSerenade", () => {
  it("says they sing to you on the day it opens and that they sang afterwards", async () => {
    dedications = [dedication(1)];
    const first = open(Date.now());
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("Ana, hoy te cantan a ti");
    first.unmount();

    open(Date.now() - 3 * 24 * HOUR);
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("Ana, esto te cantaron");
  });

  it("counts how many discs show on the page out of all of them", async () => {
    dedications = [dedication(1), dedication(2), dedication(3, { status: "HIDDEN" })];
    open();
    expect(await screen.findByText("2 de 3 en tu página")).toBeInTheDocument();
  });

  it("has no list of discs with a single disc: the player is all there is", async () => {
    dedications = [dedication(1)];
    open();
    await screen.findByText("“Mensaje 1”");
    expect(screen.queryByRole("heading", { name: /Tus discos/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/en tu página$/)).not.toBeInTheDocument();
  });

  it("plays a disc and hides another one with two separate buttons of the same row", async () => {
    const user = userEvent.setup();
    dedications = [dedication(1), dedication(2), dedication(3)];
    open();
    const list = within(await screen.findByRole("region", { name: /Tus discos/ }));

    // hiding the third one does not load it in the player
    await user.click(list.getByRole("button", { name: "Mostrar “Canción 3” en tu serenata" }));
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining("/dedications/d3/visibility"),
        expect.objectContaining({ method: "PATCH", body: JSON.stringify({ status: "HIDDEN" }) }),
      ),
    );
    expect(list.getByRole("button", { name: "Elegir Canción 1" })).toHaveAttribute("aria-pressed", "true");

    // tapping the song of the second row is what loads it
    await user.click(list.getByRole("button", { name: "Elegir Canción 2" }));
    expect(list.getByRole("button", { name: "Elegir Canción 2" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("“Mensaje 2”")).toBeInTheDocument();
  });

  it("moves to the next and the previous disc from the player, on any screen", async () => {
    const user = userEvent.setup();
    dedications = [dedication(1), dedication(2)];
    open();
    await screen.findByText("“Mensaje 1”");
    expect(screen.getByRole("button", { name: "Disco anterior" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Siguiente disco" }));
    expect(await screen.findByText("“Mensaje 2”")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Siguiente disco" })).toBeDisabled();
  });

  it("makes the song the big text, without quotes, when the dedication has no message", async () => {
    dedications = [dedication(1, { message: null })];
    open();
    // the small player of the phone repeats the title in a span; the big text is the paragraph
    await screen.findAllByText("Canción 1");
    const title = screen.getAllByText("Canción 1").find((element) => element.tagName === "P")!;
    expect(title).toBeDefined();
    expect(title.textContent).not.toMatch(/[“”]/);
    expect(screen.queryByText(/no trae mensaje/)).not.toBeInTheDocument();
  });

  it("has the two buttons that go with the page: see it and share it", async () => {
    dedications = [dedication(1)];
    open();
    expect(await screen.findByRole("link", { name: "Ver mi página" })).toHaveAttribute("href", "/serenata/ana-abc");
    expect(screen.getByRole("button", { name: "Compartir" })).toBeInTheDocument();
  });
});
