import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toast } from "sonner";
import { apiError, ok, renderWithQuery } from "@/test/helpers";
import { NotifyPreference } from "./notify-preference";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const fetchMock = vi.fn<typeof fetch>();

function answerWith(current: boolean, patch?: (body: unknown) => Response) {
  fetchMock.mockImplementation(async (url, init) => {
    expect(String(url)).toContain("/users/me/preferences");
    if (init?.method === "PATCH") return patch ? patch(JSON.parse(String(init.body))) : ok(JSON.parse(String(init.body)));
    return ok({ notifyPortraitSongs: current });
  });
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.mocked(toast.success).mockClear();
  vi.mocked(toast.error).mockClear();
});

describe("NotifyPreference", () => {
  it("shows the notice as on when nothing was ever chosen (the server answers the default)", async () => {
    answerWith(true);
    renderWithQuery(<NotifyPreference />);

    expect(await screen.findByRole("switch", { name: "Avisarme por correo" })).toBeChecked();
    expect(screen.getByText("Cuando lleguen canciones, a cualquiera de tus mariachis.")).toBeInTheDocument();
    // the email links to this row
    expect(document.getElementById("avisos")).not.toBeNull();
  });

  it("shows it as off when the person turned it off", async () => {
    answerWith(false);
    renderWithQuery(<NotifyPreference />);

    expect(await screen.findByRole("switch", { name: "Avisarme por correo" })).not.toBeChecked();
  });

  it("turns it off with a PATCH that carries only the choice, and confirms briefly", async () => {
    const user = userEvent.setup();
    answerWith(true);
    renderWithQuery(<NotifyPreference />);

    await user.click(await screen.findByRole("switch", { name: "Avisarme por correo" }));

    await waitFor(() => expect(screen.getByRole("switch")).not.toBeChecked());
    const patch = fetchMock.mock.calls.find(([, init]) => init?.method === "PATCH");
    expect(JSON.parse(String(patch?.[1]?.body))).toEqual({ notifyPortraitSongs: false });
    expect(toast.success).toHaveBeenCalledWith("Avisos apagados", { duration: 1000 });
  });

  it("turns it back on", async () => {
    const user = userEvent.setup();
    answerWith(false);
    renderWithQuery(<NotifyPreference />);

    await user.click(await screen.findByRole("switch"));

    await waitFor(() => expect(screen.getByRole("switch")).toBeChecked());
    expect(toast.success).toHaveBeenCalledWith("Avisos activados", { duration: 1000 });
  });

  it("keeps the old choice and says why when saving fails", async () => {
    const user = userEvent.setup();
    answerWith(true, () => apiError(500, "boom"));
    renderWithQuery(<NotifyPreference />);

    await user.click(await screen.findByRole("switch"));

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(screen.getByRole("switch")).toBeChecked();
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("offers to retry instead of a switch that would lie when the choice cannot be read", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce(apiError(500, "boom"));
    renderWithQuery(<NotifyPreference />);

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();

    fetchMock.mockResolvedValueOnce(ok({ notifyPortraitSongs: false }));
    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("switch")).not.toBeChecked();
  });
});
