import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PortraitStoryDialog } from "./portrait-story-dialog";

function shirts(): string[] {
  // The preview and the picture to export are the same crowd, drawn twice: read the first set of figures
  return [...document.querySelectorAll("svg[viewBox='0 -20 240 340']")].map((figure) => figure.innerHTML);
}

describe("PortraitStoryDialog", () => {
  const open = () => render(<PortraitStoryDialog open onOpenChange={() => {}} slug="ana-1" ownerName="Ana" url="https://x/retrato/ana-1" />);

  it("explains that the figures are made up and the owner's own stays hidden", () => {
    open();

    expect(screen.getByText(/el tuyo se queda escondido/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Descargar imagen" })).toBeInTheDocument();
  });

  it("starts with the same crowd every time, and a button gives another one", async () => {
    const user = userEvent.setup();
    const first = open();
    const before = shirts();
    first.unmount();

    open();
    expect(shirts()).toEqual(before);

    await user.click(screen.getByRole("button", { name: "Otra combinación" }));
    expect(shirts()).not.toEqual(before);
  });

  it("is the invitation while the mariachi is being built, with its button for another crowd", () => {
    open();

    expect(screen.getByText(/Los monitos de la imagen son inventados/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Otra combinación" })).toBeInTheDocument();
  });

  it("is the result once finished: the two real figures, and no crowd to shuffle", () => {
    const wearing = { headAccessory: null, shirt: "shirt.band-tee", outerwear: null, bottom: "bottom.jeans", shoes: "shoes.sneakers", bodyAccessory: null, tone: "tone.medium" };
    render(
      <PortraitStoryDialog
        open
        onOpenChange={() => {}}
        slug="ana-1"
        ownerName="Ana"
        url="https://x/retrato/ana-1"
        result={{ self: wearing, others: { ...wearing, shirt: "shirt.western" }, selfSongs: 4, othersSongs: 9 }}
      />,
    );

    expect(screen.getByText(/Tus dos monitos, tal como quedaron/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Otra combinación" })).not.toBeInTheDocument();
    expect(screen.getAllByText("Así quedó").length).toBeGreaterThan(0);
    expect(screen.getAllByText("9 canciones").length).toBeGreaterThan(0);
  });
});
