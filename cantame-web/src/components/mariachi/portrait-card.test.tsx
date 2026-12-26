import { screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ok, renderWithQuery } from "@/test/helpers";
import type { PortraitSummary } from "@/types/portrait";
import { PortraitCard } from "./portrait-card";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, ...props }: { children: React.ReactNode }) => <a {...(props as object)}>{children}</a>,
}));

const fetchMock = vi.fn<typeof fetch>();

const summary = (over: Partial<PortraitSummary>): PortraitSummary => ({
  id: "p1",
  slug: "ana-1",
  url: "https://x/retrato/ana-1",
  status: "ACTIVE",
  visibility: "BOTH",
  createdAt: "2026-12-20T10:00:00Z",
  archivedAt: null,
  selfSongCount: 4,
  othersSongCount: 9,
  ...over,
});

const side = (look: object) => ({ look, songCount: 3, stored: null, current: null });
const look = (over: object) => ({ headAccessory: null, shirt: "shirt.tee-white", outerwear: null, bottom: "bottom.jeans", shoes: "shoes.sneakers", bodyAccessory: null, tone: "tone.medium", ...over });

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe("PortraitCard", () => {
  it("shows one generic figure for a mariachi still in construction, without asking for anything", () => {
    const { container } = renderWithQuery(<PortraitCard portrait={summary({})} />);

    expect(container.querySelectorAll("svg")).toHaveLength(1);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows both frozen figures of a finished one, each dancing its own dance", async () => {
    fetchMock.mockImplementation(async (url) => {
      if (String(url).endsWith("/portraits/me/ana-1")) {
        return ok({
          ...summary({ status: "ARCHIVED", archivedAt: "2026-12-25T10:00:00Z" }),
          self: side(look({ bodyAccessory: "body_accessory.guitar" })),
          others: side(look({ headAccessory: "head_accessory.sombrero", outerwear: "outerwear.charro-jacket" })),
        });
      }
      throw new Error(`unexpected request ${String(url)}`);
    });
    const { container } = renderWithQuery(<PortraitCard portrait={summary({ status: "ARCHIVED", archivedAt: "2026-12-25T10:00:00Z" })} />);

    expect(await screen.findByText("Lo que armé")).toBeInTheDocument();
    expect(screen.getByText("Lo que piensan de mí")).toBeInTheDocument();
    const dances = [...container.querySelectorAll("svg[data-dance]")].map((figure) => figure.getAttribute("data-dance"));
    expect(dances).toEqual(["guitar", "regional"]);
  });

  it("falls back to generic figures when the finished one cannot be read", async () => {
    fetchMock.mockImplementation(async () => new Response("{}", { status: 500, headers: { "Content-Type": "application/json" } }));
    const { container } = renderWithQuery(<PortraitCard portrait={summary({ status: "ARCHIVED", archivedAt: "2026-12-25T10:00:00Z" })} />);

    expect(await screen.findByText("Lo que armé")).toBeInTheDocument();
    expect(container.querySelectorAll("svg[data-dance]")).toHaveLength(2);
  });
});
