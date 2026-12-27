import { screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiError, ok, renderWithQuery } from "@/test/helpers";
import { routerMock } from "@/test/router-mock";
import { Landing } from "./landing";

vi.mock("@tanstack/react-router", () => routerMock);

const fetchMock = vi.fn<typeof fetch>();
const HOUR = 3_600_000;

type Phase = "upcoming" | "receiving" | "preparing" | "opened" | null;

function season(phase: Exclude<Phase, null>) {
  const now = Date.now();
  const at = (hours: number) => new Date(now + hours * HOUR).toISOString();
  const dates = {
    upcoming: { startsAt: at(24), receivingEndsAt: at(240), opensAt: at(300) },
    receiving: { startsAt: at(-24), receivingEndsAt: at(240), opensAt: at(300) },
    preparing: { startsAt: at(-300), receivingEndsAt: at(-1), opensAt: at(48) },
    opened: { startsAt: at(-300), receivingEndsAt: at(-100), opensAt: at(-60) },
  }[phase];
  return { seasonId: "s", slug: "s", ...dates };
}

function answer({ phase, signedIn = false }: { phase: Phase; signedIn?: boolean }) {
  fetchMock.mockImplementation(async (url) => {
    const target = String(url);
    if (target.includes("/seasons/current")) return ok(phase ? season(phase) : null);
    if (target.includes("/serenades/me")) return ok(null);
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

describe("Landing", () => {
  it("is the serenade's while the season receives: its headline, its steps, and the mariachi last", async () => {
    answer({ phase: "receiving" });
    const { container } = renderWithQuery(<Landing />);

    expect(await screen.findByRole("heading", { level: 1, name: /Haz que una canción diga lo que tú sientes/ })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: /Tres pasos y una serenata/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Escucha con calma/ })).toBeInTheDocument();
    // The order of the sections: the mariachi comes after the serenade's story
    const ids = [...container.querySelectorAll("section[id]")].map((section) => section.id);
    expect(ids).toEqual(["serenata", "mariachi"]);
  });

  it.each<Phase>(["upcoming", "preparing", "opened", null])("is the mariachi's when the season is %s: headline, button and steps agree", async (phase) => {
    answer({ phase });
    const { container } = renderWithQuery(<Landing />);

    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("Tus canciones te visten.");
    expect(await screen.findByRole("link", { name: "Armar mi mariachi" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Crear mi serenata" })).not.toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: /Tres pasos y un mariachi/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Y cada 14 de febrero, una serenata/ })).toBeInTheDocument();
    // The serenade is told after the mariachi
    expect([...container.querySelectorAll("section[id]")].map((section) => section.id)).toEqual(["mariachi", "serenata"]);
  });

  it("invites to listen once the serenades have opened, and remembers where the login must go", async () => {
    answer({ phase: "opened" });
    renderWithQuery(<Landing />);

    expect(await screen.findByRole("heading", { name: "Las serenatas ya se abrieron" })).toBeInTheDocument();
    expect(screen.getByText(/Las próximas se abren el 14 de febrero/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Escuchar mi serenata" })).toHaveAttribute("href", "/login?redirect=/dashboard");
  });

  it("sends whoever has a session straight to the serenade when it has opened", async () => {
    answer({ phase: "opened", signedIn: true });
    renderWithQuery(<Landing />);

    expect(await screen.findByRole("link", { name: "Escuchar mi serenata" })).toHaveAttribute("href", "/dashboard");
  });

  it("has no button in the band before the serenades open", async () => {
    answer({ phase: "preparing" });
    renderWithQuery(<Landing />);

    await screen.findByRole("heading", { name: "Tu serenata se está cocinando" });
    expect(screen.queryByRole("link", { name: "Escuchar mi serenata" })).not.toBeInTheDocument();
  });

  it("says the link of the example the way it really is, and offers no fragment to pick in the serenade's steps", async () => {
    answer({ phase: "receiving" });
    renderWithQuery(<Landing />);

    expect(await screen.findByText(/^cantame\.corazonmio\.love\/serenata\//)).toBeInTheDocument();
    expect(screen.queryByText("Elige el fragmento")).not.toBeInTheDocument();
  });
});
