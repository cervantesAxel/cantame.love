import { describe, expect, it } from "vitest";
import { consumeRedirect, isSafeRedirect, rememberRedirect } from "./redirect";

describe("post-login redirect", () => {
  it.each(["/dashboard", "/history?page=2", "/serenata/ana-1"])("accepts the same-site path %s", (path) => {
    expect(isSafeRedirect(path)).toBe(true);
  });

  it.each(["https://evil.example/", "//evil.example", "/\\evil.example", "javascript:alert(1)", "dashboard", "", undefined, null, 42])(
    "rejects %s, which would turn the login into an open redirect",
    (value) => {
      expect(isSafeRedirect(value)).toBe(false);
    },
  );

  it("is handed over exactly once", () => {
    rememberRedirect("/history");
    expect(consumeRedirect()).toBe("/history");
    expect(consumeRedirect()).toBeNull();
  });

  it("never stores an unsafe destination", () => {
    rememberRedirect("https://evil.example/");
    expect(consumeRedirect()).toBeNull();
  });
});
