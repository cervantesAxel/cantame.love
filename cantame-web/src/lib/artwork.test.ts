import { describe, expect, it } from "vitest";
import { artworkAt } from "./artwork";

const COVER = "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/8b/0a/ea/8b0aea60/602527644271.jpg/100x100bb.jpg";

describe("artworkAt", () => {
  it("asks for the size it is given", () => {
    expect(artworkAt(COVER, 600)).toBe(COVER.replace("100x100bb", "600x600bb"));
  });

  it("works with the 60px cover and with a smaller size than the original", () => {
    expect(artworkAt(COVER.replace("100x100bb", "60x60bb"), 300)).toContain("/300x300bb.jpg");
    expect(artworkAt(COVER.replace("100x100bb", "1000x1000bb"), 200)).toContain("/200x200bb.jpg");
  });

  it("keeps the quality suffix and the extension of older URLs", () => {
    expect(artworkAt(COVER.replace("100x100bb.jpg", "100x100bb-85.jpg"), 400)).toMatch(/\/400x400bb-85\.jpg$/);
    expect(artworkAt(COVER.replace("100x100bb.jpg", "100x100bb.png"), 400)).toMatch(/\/400x400bb\.png$/);
  });

  it("only touches the size at the end of the URL", () => {
    const url = "https://example.com/100x100bb/cover.jpg";
    expect(artworkAt(url, 600)).toBe(url);
  });

  it("returns a URL without a size, or a size that makes no sense, as it came", () => {
    expect(artworkAt("https://example.com/cover.jpg", 600)).toBe("https://example.com/cover.jpg");
    expect(artworkAt(COVER, 0)).toBe(COVER);
    expect(artworkAt(COVER, Number.NaN)).toBe(COVER);
  });
});
