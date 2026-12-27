import { screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ok, renderWithQuery } from "@/test/helpers";
import type { PortraitSummary } from "@/types/portrait";
import { PortraitCard } from "./portrait-card";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, params, className }: { children: React.ReactNode; to: string; params?: { slug: string }; className?: string }) => (
    <a className={className} href={to.replace("$slug", params?.slug ?? "")}>
      {children}
    </a>
  ),
}));

const fetchMock = vi.fn<typeof fetch>();

const summary = (over: Partial<PortraitSummary>): PortraitSummary => ({
  id: "p1",
  slug: "ana-1",
  url: "https://x/retrato/ana-1",
  status: "ACTIVE",
  visibility: "BOTH",
  createdAt: "2026-12-20T10:00:00Z",
  sealedAt: "2026-12-20T10:05:00Z",
  archivedAt: null,
  selfSongCount: 4,
  othersSongCount: 9,
  ...over,
});

const side = (look: object | null, songCount = 3) => ({ look, songCount, stored: null, current: null });
const look = (over: object) => ({ headAccessory: null, shirt: "shirt.tee-white", outerwear: null, bottom: "bottom.jeans", shoes: "shoes.sneakers", bodyAccessory: null, tone: "tone.medium", ...over });

function serve(self: ReturnType<typeof side>, others: ReturnType<typeof side>, over: Partial<PortraitSummary> = {}) {
  fetchMock.mockImplementation(async (url) => {
    if (String(url).endsWith("/portraits/me/ana-1")) return ok({ ...summary(over), self, others });
    throw new Error(`unexpected request ${String(url)}`);
  });
}

const dances = (container: HTMLElement) => [...container.querySelectorAll("svg[data-dance]")].map((figure) => figure.getAttribute("data-dance"));

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe("PortraitCard of a created mariachi", () => {
  it("shows both figures as they are going, each with its caption", async () => {
    serve(side(look({ bodyAccessory: "body_accessory.guitar" })), side(look({ headAccessory: "head_accessory.headphones", shirt: "shirt.sparkle" })));
    const { container } = renderWithQuery(<PortraitCard portrait={summary({})} />);

    expect(await screen.findByText("Lo que armé yo")).toBeInTheDocument();
    expect(screen.getByText("Lo que piensan de mí")).toBeInTheDocument();
    await vi.waitFor(() => expect(dances(container)).toEqual(["guitar", "dj"]));
  });

  it("draws a dashed silhouette, not a dimmed figure, for the side that has no songs", async () => {
    serve(side(look({ bodyAccessory: "body_accessory.guitar" })), side(null, 0));
    const { container } = renderWithQuery(<PortraitCard portrait={summary({ othersSongCount: 0 })} />);

    const empty = await screen.findByRole("img", { name: "Lo que piensan de mí" });
    expect(empty).toHaveTextContent("?");
    expect(empty).not.toHaveAttribute("data-dance");
    expect(dances(container)).toEqual(["guitar"]);
    expect(container.querySelector(".opacity-70")).toBeNull();
  });

  it.each([
    [3, 0, "Ahora te toca pedir canciones"],
    [1, 0, "Ahora te toca pedir canciones"],
    [3, 2, "Ya puedes compararlos"],
  ])("with %d own songs and %d from others the title says: %s", async (own, others, title) => {
    serve(side(own ? look({}) : null, own), side(others ? look({}) : null, others));
    renderWithQuery(<PortraitCard portrait={summary({ selfSongCount: own, othersSongCount: others })} />);
    expect(await screen.findByRole("heading", { name: title })).toBeInTheDocument();
  });

  it("says its own songs are sealed instead of showing places left to fill, and the two ways forward", async () => {
    serve(side(look({})), side(look({}), 1));
    renderWithQuery(<PortraitCard portrait={summary({ selfSongCount: 3, othersSongCount: 1 })} />);

    expect(await screen.findByText("3 canciones, selladas")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(screen.getByText("1 canción")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver mi mariachi" })).toHaveAttribute("href", "/mariachi/ana-1");
    expect(screen.getByRole("button", { name: "Pedir canciones" })).toBeInTheDocument();
    expect(screen.getByText("Cuando lo termines podrás armar otro.")).toBeInTheDocument();
  });

  it("says that no one has sent songs yet", async () => {
    serve(side(look({})), side(null, 0));
    renderWithQuery(<PortraitCard portrait={summary({ othersSongCount: 0 })} />);
    expect(await screen.findByText("Ninguna todavía")).toBeInTheDocument();
  });
});

describe("PortraitCard of a draft", () => {
  const draft = { status: "DRAFT" as const, sealedAt: null, selfSongCount: 2, othersSongCount: 0 };

  it("says it is a draft, that it can be created, and offers only to keep building: nobody can be asked for songs yet", async () => {
    serve(side(look({ bodyAccessory: "body_accessory.guitar" }), 2), side(null, 0), draft);
    renderWithQuery(<PortraitCard portrait={summary(draft)} />);

    expect(await screen.findByText("Borrador")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Ya puedes crear tu mariachi" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Seguir creando" })).toHaveAttribute("href", "/mariachi/ana-1");
    expect(screen.queryByRole("button", { name: "Pedir canciones" })).not.toBeInTheDocument();
    expect(screen.queryByText("De los demás")).not.toBeInTheDocument();
    expect(screen.getByText("Cuando lo crees, tus amigos podrán mandarte canciones.")).toBeInTheDocument();
  });

  it("asks for the first song while it has none", async () => {
    serve(side(null, 0), side(null, 0), { ...draft, selfSongCount: 0 });
    renderWithQuery(<PortraitCard portrait={summary({ ...draft, selfSongCount: 0 })} />);

    expect(await screen.findByRole("heading", { name: "Elige tu primera canción" })).toBeInTheDocument();
  });

  it("shows how far along the draft is, with the places left to fill", async () => {
    serve(side(look({}), 2), side(null, 0), draft);
    renderWithQuery(<PortraitCard portrait={summary(draft)} />);

    expect(await screen.findByText("2 de 5")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Tus canciones" })).toHaveAttribute("aria-valuenow", "2");
  });
});

describe("PortraitCard finished", () => {
  const finished = { status: "ARCHIVED" as const, archivedAt: "2026-12-25T18:00:00Z" };

  it("is one link to the mariachi, with its date and how many songs each side had", async () => {
    serve(side(look({ bodyAccessory: "body_accessory.guitar" })), side(look({ headAccessory: "head_accessory.sombrero", outerwear: "outerwear.charro-jacket" })), finished);
    const { container } = renderWithQuery(<PortraitCard portrait={summary(finished)} />);

    const card = await screen.findByRole("link");
    expect(card).toHaveAttribute("href", "/mariachi/ana-1");
    expect(card).toHaveTextContent("25 de diciembre");
    expect(card).toHaveTextContent("4 canciones tuyas");
    expect(card).toHaveTextContent("9 canciones de los demás");
    await vi.waitFor(() => expect(dances(container)).toEqual(["guitar", "regional"]));
  });

  it("says that nobody else dressed it, and draws the dashed silhouette for that side", async () => {
    serve(side(look({ bodyAccessory: "body_accessory.guitar" })), side(null, 0), finished);
    const { container } = renderWithQuery(<PortraitCard portrait={summary({ ...finished, othersSongCount: 0 })} />);

    expect(await screen.findByText("Nadie más lo vistió")).toBeInTheDocument();
    await vi.waitFor(() => expect(dances(container)).toEqual(["guitar"]));
    expect(container.querySelector("svg:not([data-dance])")).not.toBeNull();
  });

  it("draws the plain figures when it cannot be read, for the sides that have songs", async () => {
    fetchMock.mockImplementation(async () => new Response("{}", { status: 500, headers: { "Content-Type": "application/json" } }));
    const { container } = renderWithQuery(<PortraitCard portrait={summary(finished)} />);

    await screen.findByRole("link");
    await vi.waitFor(() => expect(container.querySelectorAll("svg[data-dance]")).toHaveLength(2));
  });
});
