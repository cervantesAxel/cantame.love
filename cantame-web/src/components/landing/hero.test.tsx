import { screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { routerMock } from "@/test/router-mock";
import { apiError, ok, renderWithQuery } from "@/test/helpers";
import { Hero } from "./hero";

vi.mock("@tanstack/react-router", () => routerMock);

const fetchMock = vi.fn<typeof fetch>();

function answer(signedIn: boolean) {
  fetchMock.mockImplementation(async (url) => {
    if (String(url).includes("/users/me")) {
      return signedIn ? ok({ id: "u", email: "a@x.com", displayName: "Ana Torres", timezone: "UTC" }) : apiError(401, "Unauthorized");
    }
    throw new Error(`unexpected request ${String(url)}`);
  });
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe("Hero: the mariachi's", () => {
  it("sells the mariachi in the headline, the picture and the button, remembering where the login must go", async () => {
    answer(false);
    renderWithQuery(<Hero variant="mariachi" />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Tus canciones te visten.");
    expect(screen.getByText("Abierto todo el año")).toBeInTheDocument();
    expect(screen.getByText("Lo que armé yo")).toBeInTheDocument();
    expect(screen.getByText("Lo que piensan de mí")).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: "Armar mi mariachi" })).toHaveAttribute("href", "/login?redirect=/mariachi");
    expect(screen.getByRole("link", { name: "Cómo funciona" })).toHaveAttribute("href", "#mariachi");
    expect(screen.queryByRole("link", { name: "Crear mi serenata" })).not.toBeInTheDocument();
  });

  it("takes whoever has an account to their mariachi, and quietly back to their serenade", async () => {
    answer(true);
    renderWithQuery(<Hero variant="mariachi" />);

    expect(await screen.findByRole("link", { name: "Ir a mi mariachi" })).toHaveAttribute("href", "/mariachi");
    expect(screen.getByRole("link", { name: "Ir a mi serenata" })).toHaveAttribute("href", "/dashboard");
    expect(screen.queryByRole("link", { name: "Cómo funciona" })).not.toBeInTheDocument();
  });
});

describe("Hero: the serenade's", () => {
  it("sells the serenade, with the mariachi as the quiet link", async () => {
    answer(false);
    renderWithQuery(<Hero variant="serenade" />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Haz que una canción diga lo que tú sientes.");
    expect(await screen.findByRole("link", { name: "Crear mi serenata" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: /arma tu mariachi/i })).toHaveAttribute("href", "#mariachi");
    expect(screen.getByRole("link", { name: "Cómo funciona" })).toHaveAttribute("href", "#serenata");
    expect(screen.queryByRole("link", { name: "Armar mi mariachi" })).not.toBeInTheDocument();
  });

  it("takes whoever has an account to their serenade", async () => {
    answer(true);
    renderWithQuery(<Hero variant="serenade" />);

    expect(await screen.findByRole("link", { name: "Ir a mi serenata" })).toHaveAttribute("href", "/dashboard");
  });
});
