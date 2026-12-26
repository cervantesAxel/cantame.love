import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LoginAction } from "./login-action";

const INSTAGRAM =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21E219 Instagram 345.0.0.31.108 (iPhone15,2; iOS 17_4; es_MX; es; scale=3.00; 1170x2532; 640987541)";
const SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1";

describe("LoginAction", () => {
  it("offers Google in a real browser", () => {
    render(<LoginAction userAgent={SAFARI} />);

    expect(screen.getByRole("button", { name: /Continuar con Google/ })).toBeInTheDocument();
    expect(screen.queryByText("Ábrelo en tu navegador")).not.toBeInTheDocument();
  });

  it("tells how to get out of the browser of Instagram instead of showing a button that fails", () => {
    render(<LoginAction userAgent={INSTAGRAM} />);

    expect(screen.getByText("Ábrelo en tu navegador")).toBeInTheDocument();
    expect(screen.getByText(/Abrir en Safari/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Copiar enlace/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Continuar con Google/ })).not.toBeInTheDocument();
  });

  it("never locks anybody out: a way to try anyway brings the Google button back", async () => {
    const user = userEvent.setup();
    render(<LoginAction userAgent={INSTAGRAM} />);

    await user.click(screen.getByRole("button", { name: "Intentar de todos modos" }));

    expect(screen.getByRole("button", { name: /Continuar con Google/ })).toBeInTheDocument();
  });
});
