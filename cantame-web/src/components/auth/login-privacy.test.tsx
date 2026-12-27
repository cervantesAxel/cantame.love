import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { routerMock } from "@/test/router-mock";
import { LoginPrivacy } from "./login-privacy";

vi.mock("@tanstack/react-router", () => routerMock);

describe("LoginPrivacy", () => {
  // `<link>` is an empty element in HTML: the text inside it fell out of the link and the link had no name
  it("has a link to the privacy notice that can be found by its name", () => {
    render(<LoginPrivacy />);

    const link = screen.getByRole("link", { name: "aviso de privacidad" });
    expect(link).toHaveAttribute("href", "/privacidad");
  });

  it("keeps the words around the link in the same paragraph", () => {
    render(<LoginPrivacy />);

    expect(screen.getByRole("link").closest("p")).toHaveTextContent(
      "Al continuar aceptas que usemos tu nombre y correo para tu cuenta. Nunca publicamos nada. Lee el aviso de privacidad.",
    );
  });

  it("is 14 px at least", () => {
    const { container } = render(<LoginPrivacy />);
    expect(container.querySelector("p")).toHaveClass("text-sm");
    expect(container.querySelector("p")).not.toHaveClass("text-xs");
  });
});
