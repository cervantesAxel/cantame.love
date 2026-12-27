import { describe, expect, it } from "vitest";
import { ownerTitleKey } from "./owner-state";

describe("ownerTitleKey", () => {
  it("invites the first song while receiving with nothing yet", () => {
    expect(ownerTitleKey("receiving", 0)).toBe("dashboard.owner.title.first");
  });

  it("counts the sealed discs while receiving", () => {
    expect(ownerTitleKey("receiving", 1)).toBe("dashboard.owner.title.sealed");
    expect(ownerTitleKey("receiving", 7)).toBe("dashboard.owner.title.sealed");
  });

  it("says what is waiting once dedications are closed", () => {
    expect(ownerTitleKey("preparing", 3)).toBe("dashboard.owner.title.waiting");
  });

  it("says no discs came when none did", () => {
    expect(ownerTitleKey("preparing", 0)).toBe("dashboard.owner.title.none");
  });
});
