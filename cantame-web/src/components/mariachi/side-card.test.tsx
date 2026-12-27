import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { PortraitSideDetail } from "@/types/portrait";
import { SideCard } from "./side-card";

const look = { headAccessory: null, shirt: "shirt.tee-white", outerwear: null, bottom: "bottom.jeans", shoes: "shoes.sneakers", bodyAccessory: "body_accessory.guitar", tone: "tone.medium" };
const side = (songCount: number): PortraitSideDetail => ({ look: songCount ? look : null, songCount, stored: null, current: null });

function setup(over: Partial<React.ComponentProps<typeof SideCard>> = {}) {
  const onVisibleChange = vi.fn();
  render(
    <SideCard mine side={side(3)} archived={false} visible visibilityPending={false} onVisibleChange={onVisibleChange} {...over}>
      <p>Aquí van las canciones</p>
    </SideCard>,
  );
  return { onVisibleChange };
}

describe("SideCard", () => {
  it("puts the songs under the figure it dresses, in the same card", () => {
    setup();
    expect(screen.getByRole("region", { name: "Lo que armé yo" })).toHaveTextContent("Aquí van las canciones");
  });

  it("says how far along the own songs are, and what each side is for", () => {
    setup();
    expect(screen.getByText("3 de 5 canciones")).toBeInTheDocument();
    expect(screen.getByText("Se viste con las canciones que tú eliges.")).toBeInTheDocument();
  });

  it("says the songs of the others without a limit", () => {
    setup({ mine: false, side: side(1) });
    expect(screen.getByRole("heading", { name: "Lo que piensan de mí" })).toBeInTheDocument();
    expect(screen.getByText("1 canción")).toBeInTheDocument();
  });

  it("draws the dashed silhouette while the side has no songs", () => {
    setup({ side: side(0) });
    expect(screen.getByText("Sin canciones todavía")).toBeInTheDocument();
    const figure = screen.getByRole("img", { name: "Lo que armé yo" });
    expect(figure).toHaveTextContent("?");
  });

  it("says a finished side had no songs, not that it has none yet", () => {
    setup({ side: side(0), archived: true });
    expect(screen.getByText("Sin canciones")).toBeInTheDocument();
    expect(screen.queryByText(/todavía/i)).not.toBeInTheDocument();
  });

  it("has a switch that says what it does, and reports the change", async () => {
    const user = userEvent.setup();
    const { onVisibleChange } = setup({ visible: true });

    const toggle = screen.getByRole("switch", { name: "Se ve en tu enlace" });
    expect(toggle).toBeChecked();
    await user.click(toggle);
    expect(onVisibleChange).toHaveBeenCalledWith(false);
  });

  it("shows the switch off when the link does not show that figure", () => {
    setup({ visible: false });
    expect(screen.getByRole("switch", { name: "Se ve en tu enlace" })).not.toBeChecked();
  });

  it("cannot be switched while the change is being saved", () => {
    setup({ visibilityPending: true });
    expect(screen.getByRole("switch", { name: "Se ve en tu enlace" })).toBeDisabled();
  });

  it("says when it was created, in a line that does not depend on the screen size", () => {
    setup({ note: "Creado el 20 de diciembre. Tus canciones ya no cambian." });
    expect(screen.getByText("Creado el 20 de diciembre. Tus canciones ya no cambian.")).toBeInTheDocument();
  });

  it("has no such line unless it is given one", () => {
    setup();
    expect(screen.queryByText(/ya no cambian/)).not.toBeInTheDocument();
  });

  it("keeps the switch when it is finished (what the link shows can still be decided) but drops the hint", () => {
    setup({ archived: true });
    expect(screen.getByRole("switch", { name: "Se ve en tu enlace" })).toBeEnabled();
    expect(screen.queryByText("Se viste con las canciones que tú eliges.")).not.toBeInTheDocument();
  });
});
