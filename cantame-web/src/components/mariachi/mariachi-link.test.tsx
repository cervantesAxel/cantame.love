import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MariachiLink } from "./mariachi-link";

// The router is not what is under test: what matters is where the link points and what it asks the login to remember
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, search, ...rest }: { children?: React.ReactNode; to: string; search?: unknown }) => (
    <a href={to} data-search={JSON.stringify(search ?? null)} {...rest}>
      {children}
    </a>
  ),
}));

describe("MariachiLink", () => {
  it("goes through the login remembering the mariachi when there is no session", () => {
    render(<MariachiLink signedIn={false}>Armar</MariachiLink>);

    const link = screen.getByRole("link", { name: "Armar" });
    expect(link).toHaveAttribute("href", "/login");
    expect(JSON.parse(link.getAttribute("data-search") ?? "null")).toEqual({ redirect: "/mariachi" });
  });

  it("goes straight to the mariachis with a session, asking nothing of the login", () => {
    render(<MariachiLink signedIn>Ir</MariachiLink>);

    const link = screen.getByRole("link", { name: "Ir" });
    expect(link).toHaveAttribute("href", "/mariachi");
    expect(link.getAttribute("data-search")).toBe("null");
  });

  it("passes the rest of its props on, so a button can wear it", () => {
    render(
      <MariachiLink signedIn={false} className="big" aria-label="x">
        Armar
      </MariachiLink>,
    );

    expect(screen.getByRole("link", { name: "x" })).toHaveClass("big");
  });
});
