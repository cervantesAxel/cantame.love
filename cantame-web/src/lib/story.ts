import type { Dedication } from "@/types/dedication";

/** invite: before the opening, to ask for dedications. The others need the opened serenade. */
export type StoryKind = "invite" | "disc" | "message" | "list";

/** Songs in the "Así suena mi 14" list */
export const STORY_LIST_SIZE = 5;

/** The three stories the owner can make, in the order they are offered */
export const STORY_KINDS: StoryKind[] = ["invite", "disc", "message", "list"];

/** Size of the picture, the one Instagram stories use */
export const STORY_WIDTH = 1080;
export const STORY_HEIGHT = 1920;

/** The list shows what the owner chose to show: visible dedications, the first five */
export function storyListItems(dedications: Dedication[]): Dedication[] {
  return dedications.filter((d) => d.status === "VISIBLE").slice(0, STORY_LIST_SIZE);
}

/** "mi 14": the day of the month the serenades open */
export function storyDay(opensAtIso: string): number {
  return new Date(opensAtIso).getDate();
}

/** Which stories make sense for what the owner has picked: the message one needs a message */
export function availableStories(selected: Dedication | undefined, all: Dedication[], opened = true): StoryKind[] {
  // Sealed: nothing private can go in a picture, only the invitation to dedicate
  if (!opened) return ["invite"];
  const kinds: StoryKind[] = [];
  if (selected) kinds.push("disc");
  if (selected?.message?.trim()) kinds.push("message");
  if (storyListItems(all).length > 0) kinds.push("list");
  return kinds;
}

/** A file name that is safe on any system: "cantame-historia-disco.png" */
export function storyFileName(kind: StoryKind): string {
  const names: Record<StoryKind, string> = { invite: "invitacion", disc: "disco", message: "mensaje", list: "lista" };
  return `cantame-historia-${names[kind]}.png`;
}

/** The file of the mariachi invitation: "cantame-historia-mariachi.png" */
export const PORTRAIT_STORY_FILE = "cantame-historia-mariachi.png";

/** The file of the finished mariachi: "cantame-historia-mariachi-resultado.png" */
export const PORTRAIT_RESULT_STORY_FILE = "cantame-historia-mariachi-resultado.png";

/** Quote size that keeps long messages inside the picture */
export function quoteFontSize(message: string): number {
  const length = message.trim().length;
  if (length <= 60) return 104;
  if (length <= 120) return 88;
  if (length <= 200) return 72;
  return 60;
}
