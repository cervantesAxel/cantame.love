import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LoginStage } from "./login-stage";

describe("LoginStage", () => {
  it.each(["mariachi", "default"] as const)("draws the two mariachis with what each one is, on the %s screen", (variant) => {
    const { container } = render(<LoginStage variant={variant} />);

    expect(screen.getByText("Lo que armé yo")).toBeInTheDocument();
    expect(screen.getByText("Lo que piensan de mí")).toBeInTheDocument();
    expect(container.querySelectorAll("svg[data-dance]")).toHaveLength(2);
  });

  it("draws the crate of discs on the serenade screen, and says nothing about how many there are", () => {
    const { container } = render(<LoginStage variant="serenade" />);

    expect(screen.queryByText("Lo que armé yo")).not.toBeInTheDocument();
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByText(/disco/i)).not.toBeInTheDocument();
  });
});
