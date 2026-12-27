import { screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ok, renderWithQuery } from "@/test/helpers";
import type { Serenade } from "@/types/serenade";
import { WithPastSerenades } from "./past-serenades";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, params }: { children: React.ReactNode; to: string; params?: { slug: string } }) => (
    <a href={to.replace("$slug", params?.slug ?? "")}>{children}</a>
  ),
}));

const fetchMock = vi.fn<typeof fetch>();

const season = (id: string, year: number) => ({
  seasonId: id,
  slug: `s-${year}`,
  name: `Temporada ${year}`,
  startsAt: `${year}-01-01T00:00:00Z`,
  receivingEndsAt: `${year}-02-10T00:00:00Z`,
  opensAt: `${year}-02-14T12:00:00Z`,
  timezone: "America/Mexico_City",
});

const serenade = (slug: string, year: number, status: Serenade["status"] = "CLOSED", dedicationCount = 3): Serenade => ({
  id: `id-${slug}`,
  slug,
  url: `https://x/serenata/${slug}`,
  title: null,
  description: null,
  status,
  season: season(`season-${year}`, year),
  createdAt: `${year}-01-20T10:00:00Z`,
  closedAt: status === "CLOSED" ? `${year}-02-14T10:00:00Z` : null,
  dedicationCount,
  covers: [],
});

const pagination = { type: "offset", page: 1, limit: 10, totalItems: 2, totalPages: 1, hasNextPage: false, hasPreviousPage: false };

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

function serve(history: Serenade[], current: ReturnType<typeof season> | null) {
  fetchMock.mockImplementation(async (url) => {
    const target = String(url);
    if (target.includes("/serenades/me/history")) return ok(history, { pagination });
    if (target.includes("/seasons/current")) return ok(current);
    throw new Error(`unexpected request ${target}`);
  });
}

const page = (
  <WithPastSerenades>
    <p>La serenata de este año</p>
  </WithPastSerenades>
);

describe("WithPastSerenades", () => {
  it("is only the page the first year: no list while there is nothing earlier", async () => {
    serve([serenade("ana-2027", 2027, "RECEIVING")], season("season-2027", 2027));
    const { container } = renderWithQuery(page);

    expect(screen.getByText("La serenata de este año")).toBeInTheDocument();
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(screen.queryByRole("heading", { name: /Serenatas anteriores/ })).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute("data-past", "false");
  });

  it("does not take the serenade of this season for an earlier one", async () => {
    serve([serenade("ana-2027", 2027)], season("season-2027", 2027));
    renderWithQuery(page);

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.queryByRole("heading", { name: /Serenatas anteriores/ })).not.toBeInTheDocument();
  });

  it("lists each earlier serenade as one card, newest first, with its full date and its songs", async () => {
    serve(
      [serenade("ana-2027", 2027, "RECEIVING"), serenade("ana-2025", 2025, "CLOSED", 1), serenade("ana-2026", 2026, "CLOSED", 3)],
      season("season-2027", 2027),
    );
    const { container } = renderWithQuery(page);

    expect(await screen.findByRole("heading", { name: /Serenatas anteriores/ })).toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute("data-past", "true");
    const cards = screen.getAllByRole("link");
    // one click opens it: the card is the link, there is no second step
    expect(cards.map((card) => card.getAttribute("href"))).toEqual(["/serenata/ana-2026", "/serenata/ana-2025"]);
    expect(cards[0]).toHaveTextContent("14 de febrero de 2026");
    expect(cards[0]).toHaveTextContent("3 canciones");
    expect(cards[1]).toHaveTextContent("1 canción");
  });

  it("draws no empty frames for the years that have not come", async () => {
    serve([serenade("ana-2027", 2027, "RECEIVING"), serenade("ana-2026", 2026)], season("season-2027", 2027));
    renderWithQuery(page);

    await screen.findByRole("heading", { name: /Serenatas anteriores/ });
    expect(screen.queryByText(/Tu próxima serenata/)).not.toBeInTheDocument();
    expect(screen.queryByText("2028")).not.toBeInTheDocument();
  });

  it("shows one dashed card for the next season when the API gives one the person has no serenade in", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: Date.parse("2027-03-01T00:00:00Z") });
    try {
      serve([serenade("ana-2027", 2027), serenade("ana-2026", 2026)], season("season-2028", 2028));
      renderWithQuery(page);

      expect(await screen.findByText("Tu próxima serenata")).toBeInTheDocument();
      expect(screen.getByText("14 de febrero de 2028")).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
