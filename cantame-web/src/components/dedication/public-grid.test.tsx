import { screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithQuery } from "@/test/helpers";
import type { Dedication } from "@/types/dedication";
import { PublicGrid } from "./public-grid";

type Query = Parameters<typeof PublicGrid>[0]["query"];

const dedication = (id: number, message: string | null): Dedication => ({
  id: `d${id}`,
  song: { provider: "ITUNES", externalId: `${id}`, title: `Canción ${id}`, artist: `Artista ${id}`, thumbnailUrl: null },
  fromName: `Persona ${id}`,
  message,
  status: "VISIBLE",
  createdAt: "2026-12-01T00:00:00Z",
});

function query(items: Dedication[]): Query {
  return {
    isPending: false,
    isError: false,
    data: { pages: [{ items, pagination: { type: "cursor", limit: 20, hasNextPage: false, nextCursor: null, currentCursor: null } }], pageParams: [undefined] },
    hasNextPage: false,
    isFetchingNextPage: false,
    fetchNextPage: vi.fn(),
    refetch: vi.fn(),
  } as unknown as Query;
}

describe("PublicGrid", () => {
  it("never shows the title of a song as if it were what the person wrote", () => {
    renderWithQuery(<PublicGrid query={query([dedication(1, null), dedication(2, null), dedication(3, null)])} />);

    expect(screen.queryByText(/[“”]/)).not.toBeInTheDocument();
    // the songs are still all there
    for (const n of [1, 2, 3]) expect(screen.getAllByText(`Canción ${n}`).length).toBeGreaterThan(0);
  });

  it("quotes the message when there is one", () => {
    renderWithQuery(<PublicGrid query={query([dedication(1, "Gracias por todo"), dedication(2, null)])} />);
    expect(screen.getByText("“Gracias por todo”")).toBeInTheDocument();
  });

  it("opens with the first dedication that has a message", () => {
    renderWithQuery(<PublicGrid query={query([dedication(1, null), dedication(2, "Feliz día"), dedication(3, null)])} />);
    const cards = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(within(cards[0]!).getByText("“Feliz día”")).toBeInTheDocument();
  });

  it("offers to listen to all of them in order when there is more than one song", () => {
    renderWithQuery(<PublicGrid query={query([dedication(1, "a"), dedication(2, null)])} />);
    expect(screen.getByRole("button", { name: "Escuchar todas" })).toBeInTheDocument();
  });

  it("does not offer it for a single song", () => {
    renderWithQuery(<PublicGrid query={query([dedication(1, "a")])} />);
    expect(screen.queryByRole("button", { name: "Escuchar todas" })).not.toBeInTheDocument();
  });

  it("says so when there is nothing to show", () => {
    renderWithQuery(<PublicGrid query={query([])} />);
    expect(screen.getByText("Todavía no hay canciones para mostrar.")).toBeInTheDocument();
  });
});
