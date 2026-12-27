import { screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { routerMock } from "@/test/router-mock";
import { apiError, ok, renderWithQuery } from "@/test/helpers";
import { CtaBand } from "./cta-band";

vi.mock("@tanstack/react-router", () => routerMock);

const fetchMock = vi.fn<typeof fetch>();
const HOUR = 3_600_000;
const iso = (hours: number) => new Date(Date.now() + hours * HOUR).toISOString();
const season = (phase: "receiving" | "opened") =>
  phase === "receiving"
    ? { seasonId: "s", slug: "s", startsAt: iso(-100), receivingEndsAt: iso(100), opensAt: iso(200) }
    : { seasonId: "s", slug: "s", startsAt: iso(-900), receivingEndsAt: iso(-72), opensAt: iso(-60) };

function serve(current: ReturnType<typeof season> | null, signedIn: boolean) {
  fetchMock.mockImplementation(async (url) => {
    const target = String(url);
    if (target.includes("/seasons/current")) return ok(current);
    if (target.includes("/users/me")) {
      return signedIn ? ok({ id: "u1", email: "ana@example.com", displayName: "Ana", timezone: "UTC" }) : apiError(401, "Unauthorized");
    }
    throw new Error(`unexpected request ${target}`);
  });
}

beforeEach(() => vi.stubGlobal("fetch", fetchMock));
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe("CtaBand", () => {
  it("invites to make a serenade while dedications are open", async () => {
    serve(season("receiving"), false);
    renderWithQuery(<CtaBand />);
    expect(await screen.findByRole("link", { name: "Crea tu serenata" })).toHaveAttribute("href", "/login");
  });

  it("invites to make a mariachi the rest of the year, through the login that remembers where it was going", async () => {
    serve(season("opened"), false);
    renderWithQuery(<CtaBand />);

    expect(await screen.findByRole("heading", { name: /cómo te visten tus canciones/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Armar mi mariachi" })).toHaveAttribute("href", "/login?redirect=/mariachi");
    expect(screen.queryByRole("link", { name: "Crea tu serenata" })).not.toBeInTheDocument();
  });

  it("goes straight to the mariachi when there is a session", async () => {
    serve(season("opened"), true);
    renderWithQuery(<CtaBand />);
    await waitFor(() => expect(screen.getByRole("link", { name: "Armar mi mariachi" })).toHaveAttribute("href", "/mariachi"));
  });

  it("offers the mariachi when there is no season at all", async () => {
    serve(null, false);
    renderWithQuery(<CtaBand />);
    expect(await screen.findByRole("link", { name: "Armar mi mariachi" })).toBeInTheDocument();
  });

  it("draws nothing until it knows the season, so its words do not change right after it appears", () => {
    fetchMock.mockImplementation(() => new Promise(() => undefined));
    const { container } = renderWithQuery(<CtaBand />);
    expect(container).toBeEmptyDOMElement();
  });
});
