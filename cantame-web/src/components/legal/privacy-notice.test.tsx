import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import es from "@/i18n/es.json";
import { renderWithQuery } from "@/test/helpers";
import { PrivacyNotice } from "./privacy-notice";

describe("PrivacyNotice", () => {
  it("shows every section with its heading, in order", () => {
    renderWithQuery(<PrivacyNotice />);

    expect(screen.getByRole("heading", { level: 1, name: "Aviso de privacidad" })).toBeInTheDocument();
    const headings = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual(Object.values(es.privacy.sections).map((section) => section.title));
  });

  it("lists what is stored for each kind of person", () => {
    renderWithQuery(<PrivacyNotice />);

    expect(screen.getByRole("heading", { level: 3, name: /crear una serenata|creas una serenata/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: /dedicas una canción/i })).toBeInTheDocument();
    expect(screen.getByText(/No vendemos tus datos/)).toBeInTheDocument();
  });

  it("tells where to send a request even when no contact email is configured", () => {
    renderWithQuery(<PrivacyNotice />);

    expect(screen.getByRole("link", { name: "corazonmio.love" })).toHaveAttribute("href", "https://corazonmio.love");
  });
});
