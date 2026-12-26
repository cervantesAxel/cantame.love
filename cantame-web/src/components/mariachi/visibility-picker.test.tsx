import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { VisibilityPicker } from "./visibility-picker";

describe("VisibilityPicker", () => {
  it("offers the four choices and marks the current one", () => {
    render(<VisibilityPicker value="SELF" onChange={() => {}} />);

    expect(screen.getAllByRole("radio")).toHaveLength(4);
    expect(screen.getByRole("radio", { name: /Solo el que armé yo/ })).toBeChecked();
    expect(screen.getByRole("radio", { name: /Nada/ })).not.toBeChecked();
  });

  it("reports the choice, and ignores a click on the one that is already chosen", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<VisibilityPicker value="NONE" onChange={onChange} />);

    await user.click(screen.getByRole("radio", { name: /Nada/ }));
    expect(onChange).not.toHaveBeenCalled();

    await user.click(screen.getByRole("radio", { name: /Los dos/ }));
    expect(onChange).toHaveBeenCalledWith("BOTH");
  });

  it("cannot be changed while a change is being saved", () => {
    render(<VisibilityPicker value="NONE" onChange={() => {}} disabled />);

    for (const radio of screen.getAllByRole("radio")) expect(radio).toBeDisabled();
  });
});
