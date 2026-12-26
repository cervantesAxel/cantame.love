import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ok, renderWithQuery } from "@/test/helpers";
import type { Serenade } from "@/types/serenade";
import { WithPastSerenades } from "./past-serenades";

const navigate = vi.fn();
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => navigate,
  Link: ({ children }: { children: React.ReactNode }) => <a href="#">{children}</a>,
}));

const fetchMock = vi.fn<typeof fetch>();

const season = (id: string, year: number) => ({
  seasonId: id,
  slug: `s-${year}`,
  name: `Temporada ${year}`,
  startsAt: `${year}-01-01T00:00:00Z`,
  receivingEndsAt: `${year}-02-10T00:00:00Z`,
  opensAt: `${year}-02-14T00:00:00Z`,
  timezone: "America/Mexico_City",
});

const serenade = (slug: string, year: number, status: Serenade["status"] = "CLOSED"): Serenade => ({
  id: `id-${slug}`,
  slug,
  url: `https://x/serenata/${slug}`,
  title: null,
  description: null,
  status,
  season: season(`season-${year}`, year),
  createdAt: `${year}-01-20T10:00:00Z`,
  closedAt: status === "CLOSED" ? `${year}-02-14T10:00:00Z` : null,
  dedicationCount: 3,
  covers: [],
});

const pagination = { type: "offset", page: 1, limit: 10, totalItems: 2, totalPages: 1, hasNextPage: false, hasPreviousPage: false };

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("scrollTo", vi.fn());
});
afterEach(() => {
  fetchMock.mockReset();
  navigate.mockReset();
  vi.unstubAllGlobals();
});

function serve(history: Serenade[], current: ReturnType<typeof season> | null) {
  fetchMock.mockImplementation(async (url) => {
    const target = String(url);
    if (target.includes("/serenades/me/history")) return ok(history, { pagination });
    if (target.includes("/seasons/current")) return ok(current);
    if (target.includes("/users/me")) return ok({ id: "u1", email: "ana@example.com", displayName: "Ana Torres", timezone: "UTC" });
    throw new Error(`unexpected request ${target}`);
  });
}

describe("WithPastSerenades", () => {
  it("is only the page the first year: no shelf while there is nothing earlier", async () => {
    serve([serenade("ana-2027", 2027, "RECEIVING")], season("season-2027", 2027));
    const { container } = renderWithQuery(
      <WithPastSerenades>
        <p>La serenata de este año</p>
      </WithPastSerenades>,
    );

    expect(screen.getByText("La serenata de este año")).toBeInTheDocument();
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(screen.queryByRole("heading", { name: /Tu historial/ })).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute("data-past", "false");
  });

  it("puts the shelf under the page once there is an earlier serenade, with it open", async () => {
    serve([serenade("ana-2027", 2027, "RECEIVING"), serenade("ana-2026", 2026)], season("season-2027", 2027));
    const { container } = renderWithQuery(
      <WithPastSerenades>
        <p>La serenata de este año</p>
      </WithPastSerenades>,
    );

    expect(await screen.findByRole("heading", { name: /Tu historial/ })).toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute("data-past", "true");
    // the earlier one is the one shown, and it opens on its own page
    expect(screen.getByRole("link", { name: "Ver esta serenata" })).toBeInTheDocument();
    expect(screen.getByText(/Creada el .+, se abrió el .+\./)).toBeInTheDocument();
  });

  it("does not take the serenade of this season for an earlier one", async () => {
    // history has only the current season's serenade, and the season endpoint says so
    serve([serenade("ana-2027", 2027)], season("season-2027", 2027));
    renderWithQuery(
      <WithPastSerenades>
        <p>La serenata de este año</p>
      </WithPastSerenades>,
    );

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.queryByRole("heading", { name: /Tu historial/ })).not.toBeInTheDocument();
  });

  it("opens an earlier serenade when its disc is clicked a second time, and goes up on the current one", async () => {
    const user = userEvent.setup();
    serve([serenade("ana-2027", 2027, "RECEIVING"), serenade("ana-2026", 2026), serenade("ana-2025", 2025)], season("season-2027", 2027));
    renderWithQuery(
      <WithPastSerenades>
        <p>La serenata de este año</p>
      </WithPastSerenades>,
    );
    await screen.findByRole("heading", { name: /Tu historial/ });
    const discs = () => screen.getAllByRole("button").filter((b) => /20\d\d/.test(b.getAttribute("aria-label") ?? b.textContent ?? ""));
    expect(discs().length).toBeGreaterThanOrEqual(3);

    // first click on another earlier disc: it is shown, nothing opens
    await user.click(discs().find((b) => /2025/.test(b.getAttribute("aria-label") ?? b.textContent ?? ""))!);
    expect(navigate).not.toHaveBeenCalled();
    // second click on the one that is shown: it opens
    await user.click(discs().find((b) => /2025/.test(b.getAttribute("aria-label") ?? b.textContent ?? ""))!);
    expect(navigate).toHaveBeenCalledWith({ to: "/serenata/$slug", params: { slug: "ana-2025" } });

    // the disc of this season is the page itself
    await user.click(discs().find((b) => /2027/.test(b.getAttribute("aria-label") ?? b.textContent ?? ""))!);
    expect(window.scrollTo).toHaveBeenCalled();
  });
});
