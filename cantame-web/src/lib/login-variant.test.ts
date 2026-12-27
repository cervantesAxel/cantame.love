import { describe, expect, it } from "vitest";
import { loginVariant } from "./login-variant";

describe("loginVariant", () => {
  it("asks for the mariachi screen to whoever was going to a mariachi, whichever one", () => {
    expect(loginVariant("/mariachi")).toBe("mariachi");
    expect(loginVariant("/mariachi/ana-abc123")).toBe("mariachi");
    expect(loginVariant("/mariachi?x=1")).toBe("mariachi");
  });

  it("asks for the serenade screen to whoever was going to their serenade", () => {
    expect(loginVariant("/dashboard")).toBe("serenade");
    expect(loginVariant("/dashboard#opened")).toBe("serenade");
  });

  it("gives the general screen when there is no destination or it is another place", () => {
    expect(loginVariant(undefined)).toBe("default");
    expect(loginVariant("")).toBe("default");
    expect(loginVariant("/historial")).toBe("default");
  });

  it("does not take a path that only starts the same way for the one it names", () => {
    expect(loginVariant("/mariachis-de-otro")).toBe("default");
    expect(loginVariant("/dashboardx")).toBe("default");
  });

  it("never trusts a destination that is not a path of this site", () => {
    expect(loginVariant("https://evil.example/mariachi")).toBe("default");
    expect(loginVariant("//evil.example/mariachi")).toBe("default");
    expect(loginVariant(42)).toBe("default");
  });
});
