import { describe, expect, it } from "vitest";
import { formatClock, senderLabel } from "./dedication";

const t = ((key: string, options?: { name?: string }) =>
  key === "dedication.from" ? `De ${options?.name}` : "Sin firma") as never;

describe("senderLabel", () => {
  it("names the sender", () => {
    expect(senderLabel({ fromName: "Mariana" }, t)).toBe("De Mariana");
  });

  it("says 'Sin firma' when there is no name, or only blanks", () => {
    expect(senderLabel({ fromName: null }, t)).toBe("Sin firma");
    expect(senderLabel({ fromName: "   " }, t)).toBe("Sin firma");
  });
});

describe("formatClock", () => {
  it("shows minutes and two-digit seconds", () => {
    expect(formatClock(0)).toBe("0:00");
    expect(formatClock(7.9)).toBe("0:07");
    expect(formatClock(30)).toBe("0:30");
    expect(formatClock(75)).toBe("1:15");
  });

  it("copes with a clip whose length is not known yet", () => {
    expect(formatClock(Number.NaN)).toBe("0:00");
    expect(formatClock(-4)).toBe("0:00");
  });
});
