import { screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiError, ok, renderWithQuery } from "@/test/helpers";
import { MakeYourOwn } from "./make-your-own";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => <a href={to}>{children}</a>,
}));

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe("MakeYourOwn", () => {
  it("invites a visitor without a session to log in and make theirs", async () => {
    fetchMock.mockImplementation(async () => apiError(401, "Unauthorized"));
    renderWithQuery(<MakeYourOwn />);

    expect(screen.getByRole("heading", { name: "¿Y el tuyo?" })).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: "Armar mi mariachi" })).toHaveAttribute("href", "/login");
  });

  it("sends somebody who is already logged in to their own mariachis", async () => {
    fetchMock.mockImplementation(async () => ok({ id: "u1", email: "a@x.com", displayName: "Ana Torres", timezone: "UTC" }));
    renderWithQuery(<MakeYourOwn />);

    expect(await screen.findByRole("link", { name: "Ir a mi mariachi" })).toHaveAttribute("href", "/mariachi");
  });
});
