import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DRAWABLE_IDS } from "./items";
import { crowdLooks } from "@/lib/mariachi-crowd";
import { PortraitStory } from "./portrait-story";

describe("PortraitStory", () => {
  const crowd = crowdLooks("ana:0", 3, DRAWABLE_IDS);

  it("invites people to send songs, with the name and the link and nothing else of the owner", () => {
    render(<PortraitStory ownerName="Ana" url="https://cantame.corazonmio.love/retrato/ana-1" crowd={crowd} />);

    expect(screen.getByText("El mariachi de Ana")).toBeInTheDocument();
    expect(screen.getByText("Mándame una canción")).toBeInTheDocument();
    expect(screen.getByText("cantame.corazonmio.love/retrato/ana-1")).toBeInTheDocument();
  });

  it("draws the three made-up figures it was given, and no more", () => {
    const { container } = render(<PortraitStory ownerName="Ana" url="https://x/retrato/a" crowd={[...crowd, ...crowd]} />);

    // each figure is one drawing; the disc of the horizon is not an svg figure with a dance
    expect(container.querySelectorAll("svg[viewBox='0 -20 240 340']")).toHaveLength(3);
  });

  it("does not move: a picture has no animation to capture", () => {
    const { container } = render(<PortraitStory ownerName="Ana" url="https://x/retrato/a" crowd={crowd} />);

    expect(container.querySelector("[data-dance]")).toBeNull();
    expect(container.querySelector(".mariachi-pace")).toBeNull();
  });
});
