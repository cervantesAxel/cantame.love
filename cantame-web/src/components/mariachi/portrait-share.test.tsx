import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PortraitShare } from "./portrait-share";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const URL = "https://cantame.corazonmio.love/retrato/ana-1";
afterEach(() => {
  Reflect.deleteProperty(navigator, "share");
});

describe("PortraitShare", () => {
  it("asks for songs and says they come without an account and without telling who", () => {
    render(<PortraitShare url={URL} archived={false} onStory={() => {}} />);
    expect(screen.getByRole("heading", { name: "Pide canciones" })).toBeInTheDocument();
    expect(screen.getByText("Te las mandan sin cuenta y sin que sepas quién fue.")).toBeInTheDocument();
  });

  it("shows the link and copies it with the button inside it", async () => {
    const user = userEvent.setup();
    render(<PortraitShare url={URL} archived={false} onStory={() => {}} />);

    expect(screen.getByText("cantame.corazonmio.love/retrato/ana-1")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Copiar" }));
    // user-event puts its own clipboard in place when it is set up: read the link from there
    expect(await navigator.clipboard.readText()).toBe(URL);
    expect(await screen.findByRole("button", { name: "Copiado" })).toBeInTheDocument();
  });

  it("leads with a share button on a phone, which opens the phone's own menu", async () => {
    const user = userEvent.setup();
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", { value: share, configurable: true });
    render(<PortraitShare url={URL} archived={false} onStory={() => {}} />);

    await user.click(screen.getByRole("button", { name: "Compartir enlace" }));
    expect(share).toHaveBeenCalledWith(expect.objectContaining({ url: URL }));
  });

  it("sends the link by WhatsApp with the words that ask for songs", () => {
    render(<PortraitShare url={URL} archived={false} onStory={() => {}} />);
    const link = screen.getByRole("link", { name: "WhatsApp" });
    expect(link).toHaveAttribute("href", expect.stringContaining("wa.me"));
    expect(decodeURIComponent(link.getAttribute("href") ?? "")).toContain(URL);
  });

  it("opens the story", async () => {
    const user = userEvent.setup();
    const onStory = vi.fn();
    render(<PortraitShare url={URL} archived={false} onStory={onStory} />);
    await user.click(screen.getByRole("button", { name: "Historia" }));
    expect(onStory).toHaveBeenCalled();
  });

  it("is about how it ended up once it is finished", () => {
    render(<PortraitShare url={URL} archived onStory={() => {}} />);
    expect(screen.getByRole("heading", { name: "Comparte cómo quedó" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Pide canciones" })).not.toBeInTheDocument();
  });
});
