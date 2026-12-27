import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiError, ok, renderWithQuery } from "@/test/helpers";
import { routerMock, setMockPathname } from "@/test/router-mock";
import { SiteHeader } from "./site-header";

vi.mock("@tanstack/react-router", () => routerMock);

const fetchMock = vi.fn<typeof fetch>();

function answer(signedIn: boolean) {
  fetchMock.mockImplementation(async () => (signedIn ? ok({ id: "u", email: "a@x.com", displayName: "Ana Torres", timezone: "UTC" }) : apiError(401, "Unauthorized")));
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  setMockPathname("/");
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe("SiteHeader", () => {
  it("offers a visitor the two things the site does, as anchors, and the way in. There is no 'Empezar'", async () => {
    answer(false);
    renderWithQuery(<SiteHeader />);

    expect(await screen.findByRole("link", { name: "Entrar" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Mariachi" })).toHaveAttribute("href", "/#mariachi");
    expect(screen.getByRole("link", { name: "Serenata" })).toHaveAttribute("href", "/#serenata");
    expect(screen.queryByRole("link", { name: "Empezar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Inicio" })).not.toBeInTheDocument();
  });

  it("does not offer the way in on the page that is the way in, and keeps the anchors", async () => {
    setMockPathname("/login");
    answer(false);
    renderWithQuery(<SiteHeader />);

    expect(await screen.findByRole("link", { name: "Mariachi" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Serenata" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Entrar" })).not.toBeInTheDocument();
  });

  it("offers whoever has an account their two spaces and a menu with their name that holds 'Salir'", async () => {
    const user = userEvent.setup();
    answer(true);
    renderWithQuery(<SiteHeader />);

    expect(await screen.findByRole("link", { name: "Mi serenata" })).toHaveAttribute("href", "/dashboard");
    expect(screen.getByRole("link", { name: "Mi mariachi" })).toHaveAttribute("href", "/mariachi");
    expect(screen.queryByRole("link", { name: "Entrar" })).not.toBeInTheDocument();
    // "Salir" is not in the bar any more: it lives in the menu
    expect(screen.queryByRole("menuitem", { name: "Salir" })).not.toBeInTheDocument();

    const menu = screen.getByRole("button", { name: "Cuenta" });
    expect(menu).toHaveTextContent("Ana");
    await user.click(menu);
    expect(await screen.findByRole("menuitem", { name: "Salir" })).toBeInTheDocument();
  });

  it("opens and closes the account menu with the keyboard", async () => {
    const user = userEvent.setup();
    answer(true);
    renderWithQuery(<SiteHeader />);

    const menu = await screen.findByRole("button", { name: "Cuenta" });
    // The menu is reached with the tab key like any other control (after the logo and the two links)
    for (let presses = 0; presses < 6 && document.activeElement !== menu; presses += 1) await user.tab();
    expect(menu).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(await screen.findByRole("menuitem", { name: "Salir" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menuitem", { name: "Salir" })).not.toBeInTheDocument();
  });
});
