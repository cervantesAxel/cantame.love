import { describe, expect, it } from "vitest";
import { whatsappShareUrl } from "./share";

describe("whatsappShareUrl", () => {
  const url = "https://corazonmio.love/serenata/axel-18k56";

  it("encodes the message so a link and accents survive", () => {
    const result = whatsappShareUrl(url, `Dedícame una canción: ${url}`);
    expect(result.startsWith("https://wa.me/?text=")).toBe(true);
    expect(decodeURIComponent(result.split("text=")[1]!)).toBe(`Dedícame una canción: ${url}`);
  });

  it("adds the link when the message forgot it", () => {
    const text = decodeURIComponent(whatsappShareUrl(url, "Dedícame una canción").split("text=")[1]!);
    expect(text).toBe(`Dedícame una canción ${url}`);
  });
});
