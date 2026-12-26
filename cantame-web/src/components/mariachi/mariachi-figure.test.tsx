import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GENERIC_LOOK } from "@/lib/mariachi";
import { MariachiFigure } from "./mariachi-figure";

describe("MariachiFigure", () => {
  it("is announced with its label, and is decoration without one", () => {
    const { rerender, container } = render(<MariachiFigure look={GENERIC_LOOK} label="El mariachi de Ana" />);
    expect(screen.getByRole("img", { name: "El mariachi de Ana" })).toBeInTheDocument();

    rerender(<MariachiFigure look={GENERIC_LOOK} />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("draws the generic figure when there is no look", () => {
    const { container } = render(<MariachiFigure look={null} />);

    expect(container.querySelectorAll("svg")).toHaveLength(1);
    expect(container.querySelectorAll("circle").length).toBeGreaterThan(0);
  });

  it("does not break with ids it cannot draw", () => {
    const { container } = render(
      <MariachiFigure
        look={{ ...GENERIC_LOOK, outerwear: "outerwear.from-the-future", shirt: "shirt.unknown", tone: "tone.unknown" }}
      />,
    );

    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  it("wears what it is given: an extra changes the drawing", () => {
    const plain = render(<MariachiFigure look={GENERIC_LOOK} />).container.innerHTML;
    const withHat = render(<MariachiFigure look={{ ...GENERIC_LOOK, headAccessory: "head_accessory.sombrero" }} />)
      .container.innerHTML;

    expect(withHat).not.toBe(plain);
  });

  it("only dances when asked to", () => {
    const still = render(<MariachiFigure look={GENERIC_LOOK} />).container;
    const hopping = render(<MariachiFigure look={GENERIC_LOOK} animate />).container;

    expect(still.querySelector(".mariachi-pace")).toBeNull();
    expect(still.querySelector(".mariachi-note")).toBeNull();
    expect(hopping.querySelector(".mariachi-pace .mariachi-step")).not.toBeNull();
    expect(hopping.querySelectorAll(".mariachi-note")).toHaveLength(3);
  });

  it("dances the dance its clothes ask for, and none when it is still", () => {
    const guitarist = { ...GENERIC_LOOK, bodyAccessory: "body_accessory.guitar" };
    const dancing = render(<MariachiFigure look={guitarist} animate />).container;
    const still = render(<MariachiFigure look={guitarist} />).container;

    expect(dancing.querySelector("svg")?.getAttribute("data-dance")).toBe("guitar");
    expect(dancing.querySelector(".mariachi-strum")).not.toBeNull();
    expect(still.querySelector("svg")?.hasAttribute("data-dance")).toBe(false);
  });

  it("puts the stage of the dance around the figure", () => {
    const stage = (look: Partial<typeof GENERIC_LOOK>) =>
      render(<MariachiFigure look={{ ...GENERIC_LOOK, ...look }} animate />).container;

    expect(stage({ shirt: "shirt.sparkle" }).querySelector(".mariachi-ball")).not.toBeNull();
    expect(stage({ headAccessory: "head_accessory.headphones" }).querySelectorAll(".mariachi-bar")).toHaveLength(6);
    expect(stage({ outerwear: "outerwear.leather-black" }).querySelectorAll(".mariachi-spark")).toHaveLength(2);
    expect(stage({}).querySelector(".mariachi-ball, .mariachi-bar, .mariachi-spark")).toBeNull();
  });
});
