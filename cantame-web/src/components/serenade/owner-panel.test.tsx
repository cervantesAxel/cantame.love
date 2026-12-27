import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithQuery } from "@/test/helpers";
import { formatDate, formatTime } from "@/lib/time";
import type { Serenade, SerenadeStatus } from "@/types/serenade";
import { OwnerPanel } from "./owner-panel";

// The dialog has its own tests; here it only has to open when the story is asked for
vi.mock("@/components/stories/story-dialog", () => ({
  StoryDialog: ({ open }: { open: boolean }) => (open ? <p>diálogo de historia</p> : null),
}));

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const URL = "https://cantame.corazonmio.love/serenata/axel-18lx56";

function serenade({
  status = "RECEIVING",
  count = 2,
  closesIn = 48 * DAY + 3 * HOUR,
  opensIn = 49 * DAY,
}: { status?: SerenadeStatus; count?: number; closesIn?: number; opensIn?: number } = {}): Serenade {
  const now = Date.now();
  return {
    id: "se1",
    slug: "axel-18lx56",
    url: URL,
    title: null,
    description: null,
    status,
    season: {
      seasonId: "s1",
      slug: "s1",
      startsAt: new Date(now - 10 * DAY).toISOString(),
      receivingEndsAt: new Date(now + closesIn).toISOString(),
      opensAt: new Date(now + opensIn).toISOString(),
    },
    createdAt: new Date(now - 5 * DAY).toISOString(),
    closedAt: null,
    dedicationCount: count,
    covers: [],
  };
}

const show = (s: Serenade) => renderWithQuery(<OwnerPanel serenade={s} displayName="Axel Cervantes" />);

afterEach(() => vi.unstubAllGlobals());

describe("OwnerPanel while receiving", () => {
  it("is one card whose title says the state, under a short header", () => {
    show(serenade({ count: 2 }));
    expect(screen.getByRole("heading", { level: 1, name: "Tu serenata" })).toBeInTheDocument();
    expect(screen.getByText("Pide canciones. Se abren todas el mismo día.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Ya tienes 2 discos sellados" })).toBeInTheDocument();
    expect(screen.getByText("Recibiendo")).toBeInTheDocument();
  });

  it("invites the first song when nothing has arrived", () => {
    show(serenade({ count: 0 }));
    expect(screen.getByRole("heading", { level: 2, name: "Pide tu primera canción" })).toBeInTheDocument();
  });

  it("says one disc in the singular", () => {
    show(serenade({ count: 1 }));
    expect(screen.getByRole("heading", { level: 2, name: "Ya tienes 1 disco sellado" })).toBeInTheDocument();
  });

  it("gives the two facts: how long dedicating is open and when everything opens", () => {
    const s = serenade();
    show(s);
    expect(screen.getByText("Te pueden dedicar")).toBeInTheDocument();
    expect(screen.getByText("48 días más")).toBeInTheDocument();
    expect(screen.getByText("Se abren todos")).toBeInTheDocument();
    expect(screen.getByText(`${formatDate(s.season.opensAt)}, ${formatTime(s.season.opensAt)}`)).toBeInTheDocument();
  });

  it("counts the last day in hours and minutes", () => {
    show(serenade({ closesIn: 5 * HOUR + 12 * MINUTE + 30_000 }));
    expect(screen.getByText("5 h 12 min más")).toBeInTheDocument();
  });

  it("never says the opening date twice", () => {
    const s = serenade({ opensIn: 20 * DAY, closesIn: 19 * DAY });
    const { container } = show(s);
    const date = formatDate(s.season.opensAt);
    expect(container.textContent?.split(date).length).toBe(2);
  });

  it("has no purple strip with a countdown or a timeline any more", () => {
    const { container } = show(serenade());
    expect(container.querySelector(".bg-plum")).toBeNull();
    expect(screen.queryByText("Se cierra la recepción en")).not.toBeInTheDocument();
    expect(screen.queryByText("Mira cómo se abren")).not.toBeInTheDocument();
  });

  it("shows the sealed discs as sleeves and says nobody's name", () => {
    const { container } = show(serenade({ count: 2 }));
    expect(screen.getByRole("img", { name: "2 discos sellados" })).toBeInTheDocument();
    expect(screen.getByText("Quién y qué canción es secreto hasta que se abran.")).toBeInTheDocument();
    // A dashed sleeve with a plus waits for the next one
    expect(container.querySelector('[stroke-dasharray="7 6"]')).not.toBeNull();
  });

  it("puts three mariachis on the stage, each with its own dance", () => {
    const { container } = show(serenade());
    const dances = [...container.querySelectorAll("svg[data-dance]")].map((figure) => figure.getAttribute("data-dance"));
    expect(dances).toEqual(["rock", "guitar", "disco"]);
    expect(screen.getByRole("img", { name: "Tres mariachis tocando" })).toBeInTheDocument();
  });

  it("opens the Instagram story that asks for dedications", async () => {
    const user = userEvent.setup();
    show(serenade());
    expect(screen.queryByText("diálogo de historia")).not.toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: "Historia" })[0]!);
    expect(screen.getByText("diálogo de historia")).toBeInTheDocument();
  });
});

describe("OwnerPanel once dedications are closed", () => {
  const closed = (count: number) => serenade({ status: "PREPARING", count, closesIn: -2 * DAY, opensIn: 3 * DAY + 4 * HOUR });

  it("says what is waiting and for when, with the time left as the only fact", () => {
    const s = closed(3);
    show(s);
    expect(screen.getByText("Por abrirse")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: `3 discos esperan el ${formatDate(s.season.opensAt)}` })).toBeInTheDocument();
    expect(screen.getByText("Se abren en")).toBeInTheDocument();
    expect(screen.getByText("3 días")).toBeInTheDocument();
    expect(screen.queryByText("Te pueden dedicar")).not.toBeInTheDocument();
  });

  it("never says the opening date twice either", () => {
    const s = closed(3);
    const { container } = show(s);
    expect(container.textContent?.split(formatDate(s.season.opensAt)).length).toBe(2);
  });

  it("has nothing to share, because nobody can dedicate any more", () => {
    const { container } = show(closed(3));
    expect(screen.queryByRole("button", { name: /Copiar|Compartir/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Historia" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "WhatsApp" })).not.toBeInTheDocument();
    // …and no sleeve waits for a next one
    expect(container.querySelector('[stroke-dasharray="7 6"]')).toBeNull();
  });

  it("says no discs came, and drops the wait, when none did", () => {
    show(closed(0));
    expect(screen.getByRole("heading", { level: 2, name: "Esta vez no llegaron discos" })).toBeInTheDocument();
    expect(screen.queryByText("Se abren en")).not.toBeInTheDocument();
  });
});

describe("OwnerPanel sharing", () => {
  it("leads with the phone's share menu where there is one, and sends the serenade's link", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", Object.assign(Object.create(navigator), { share }));
    const user = userEvent.setup();
    show(serenade());

    await user.click(screen.getByRole("button", { name: "Compartir enlace" }));
    expect(share).toHaveBeenCalledWith(expect.objectContaining({ url: URL }));
    // The second copy button, under it, and the wide screen's own
    expect(screen.getByRole("button", { name: "Copiar" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copiar enlace" })).toBeInTheDocument();
  });

  it("copies the link from the first button where the browser has no share menu", async () => {
    const user = userEvent.setup();
    show(serenade());
    expect(screen.queryByRole("button", { name: "Compartir enlace" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Copiar" })).not.toBeInTheDocument();

    // One for the phone and one for the wide screen: both say the same
    const [first] = screen.getAllByRole("button", { name: "Copiar enlace" });
    await user.click(first!);
    expect(await navigator.clipboard.readText()).toBe(URL);
    expect(within(first!.parentElement!).getByText("Enlace copiado")).toBeInTheDocument();
  });

  it("sends the link by WhatsApp", () => {
    show(serenade());
    const link = screen.getByRole("link", { name: "WhatsApp" });
    expect(link).toHaveAttribute("href", expect.stringContaining("https://wa.me/?text="));
    expect(decodeURIComponent(link.getAttribute("href")!)).toContain(URL);
  });
});
