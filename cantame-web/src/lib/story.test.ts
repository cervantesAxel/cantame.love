import { describe, expect, it } from "vitest";
import type { Dedication } from "@/types/dedication";
import { availableStories, quoteFontSize, STORY_LIST_SIZE, storyDay, storyFileName, storyListItems } from "./story";

function dedication(id: string, overrides: Partial<Dedication> = {}): Dedication {
  return {
    id,
    song: { provider: "ITUNES", externalId: id, title: `Song ${id}`, artist: "Artist", thumbnailUrl: null },
    fromName: null,
    message: null,
    status: "VISIBLE",
    createdAt: "2027-02-14T06:00:00Z",
    ...overrides,
  };
}

describe("storyListItems", () => {
  it("takes the visible ones only", () => {
    const list = storyListItems([dedication("a"), dedication("b", { status: "HIDDEN" }), dedication("c")]);
    expect(list.map((d) => d.id)).toEqual(["a", "c"]);
  });

  it("stops at five", () => {
    const many = Array.from({ length: 9 }, (_, i) => dedication(String(i)));
    expect(storyListItems(many)).toHaveLength(STORY_LIST_SIZE);
  });
});

describe("availableStories", () => {
  it("offers the disc and the list, and the message only when the dedication has one", () => {
    const withMessage = dedication("a", { message: "Para ti" });
    const without = dedication("b");
    expect(availableStories(withMessage, [withMessage])).toEqual(["disc", "message", "list"]);
    expect(availableStories(without, [without])).toEqual(["disc", "list"]);
  });

  it("does not offer a blank message", () => {
    const blank = dedication("a", { message: "   " });
    expect(availableStories(blank, [blank])).toEqual(["disc", "list"]);
  });

  it("does not offer the list when nothing is visible", () => {
    const hidden = dedication("a", { status: "HIDDEN", message: "hola" });
    expect(availableStories(hidden, [hidden])).toEqual(["disc", "message"]);
  });

  it("before the opening offers only the invitation, whatever there is", () => {
    const sealed = dedication("a", { message: "no debe salir" });
    expect(availableStories(sealed, [sealed], false)).toEqual(["invite"]);
    expect(availableStories(undefined, [], false)).toEqual(["invite"]);
  });

  it("offers nothing without dedications", () => {
    expect(availableStories(undefined, [])).toEqual([]);
  });
});

describe("storyDay", () => {
  it("is the day of the month the serenades open", () => {
    expect(storyDay(new Date(2027, 1, 14, 12).toISOString())).toBe(14);
  });
});

describe("storyFileName / quoteFontSize", () => {
  it("names the file after the story", () => {
    expect(storyFileName("disc")).toBe("cantame-historia-disco.png");
    expect(storyFileName("list")).toBe("cantame-historia-lista.png");
    expect(storyFileName("invite")).toBe("cantame-historia-invitacion.png");
  });

  it("shrinks the quote as the message grows", () => {
    expect(quoteFontSize("Corto")).toBeGreaterThan(quoteFontSize("x".repeat(100)));
    expect(quoteFontSize("x".repeat(100))).toBeGreaterThan(quoteFontSize("x".repeat(300)));
  });
});
