import { screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiError, ok, renderWithQuery } from "@/test/helpers";
import { Hero } from "./hero";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, search, className }: { children: React.ReactNode; to: string; search?: { redirect?: string }; className?: string }) => (
    <a className={className} href={search?.redirect ? `${to}?redirect=${search.redirect}` : to}>
      {children}
    </a>
  ),
}));

const fetchMock = vi.fn<typeof fetch>();
const HOUR = 3_600_000;

function season(phase: "receiving" | "preparing" | null) {
  if (!phase) return null;
  const now = Date.now();
  return {
    seasonId: "s",
    slug: "s",
    startsAt: new Date(now - 24 * HOUR).toISOString(),
    receivingEndsAt: new Date(now + (phase === "receiving" ? 24 : -1) * HOUR).toISOString(),
    opensAt: new Date(now + 48 * HOUR).toISOString(),
  };
}

function answer({ phase, signedIn }: { phase: "receiving" | "preparing" | null; signedIn: boolean }) {
  fetchMock.mockImplementation(async (url) => {
    const target = String(url);
    if (target.includes("/seasons/current")) return ok(season(phase));
    if (target.includes("/users/me")) {
      return signedIn ? ok({ id: "u", email: "a@x.com", displayName: "Ana Torres", timezone: "UTC" }) : apiError(401, "Unauthorized");
    }
    throw new Error(`unexpected request ${target}`);
  });
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe("Hero", () => {
  it("makes the mariachi the big button when the season is no longer receiving, remembering where the login must go", async () => {
    answer({ phase: "preparing", signedIn: false });
    renderWithQuery(<Hero />);

    expect(await screen.findByRole("link", { name: "Armar mi mariachi" })).toHaveAttribute("href", "/login?redirect=/mariachi");
    expect(screen.queryByRole("link", { name: "Crear mi serenata" })).not.toBeInTheDocument();
    // Nothing to start for a serenade and no serenade to go back to
    expect(screen.queryByRole("link", { name: "Ir a mi serenata" })).not.toBeInTheDocument();
  });

  it("makes the mariachi the big button when there is no season at all", async () => {
    answer({ phase: null, signedIn: false });
    renderWithQuery(<Hero />);

    expect(await screen.findByRole("link", { name: "Armar mi mariachi" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Crear mi serenata" })).not.toBeInTheDocument();
  });

  it("keeps the way back to the own serenade, quietly, for whoever has a session out of season", async () => {
    answer({ phase: "preparing", signedIn: true });
    renderWithQuery(<Hero />);

    expect(await screen.findByRole("link", { name: "Ir a mi mariachi" })).toHaveAttribute("href", "/mariachi");
    expect(screen.getByRole("link", { name: "Ir a mi serenata" })).toHaveAttribute("href", "/dashboard");
  });

  it("makes the serenade the big button while it can be created, and the mariachi the quiet link", async () => {
    answer({ phase: "receiving", signedIn: false });
    renderWithQuery(<Hero />);

    expect(await screen.findByRole("link", { name: "Crear mi serenata" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: /arma tu mariachi/i })).toHaveAttribute("href", "#mariachi");
    expect(screen.queryByRole("link", { name: "Armar mi mariachi" })).not.toBeInTheDocument();
  });
});
