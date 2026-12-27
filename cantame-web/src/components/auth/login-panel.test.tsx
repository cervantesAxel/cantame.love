import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { routerMock } from "@/test/router-mock";
import { LoginPanel } from "./login-panel";

vi.mock("@tanstack/react-router", () => routerMock);
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const INSTAGRAM =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21E219 Instagram 345.0.0.31.108 (iPhone15,2; iOS 17_4; es_MX; es; scale=3.00; 1170x2532; 640987541)";
const WEBVIEW = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
const SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1";

describe("LoginPanel in a real browser", () => {
  it("offers Google, and nothing about getting out of another app", () => {
    render(<LoginPanel variant="default" userAgent={SAFARI} />);

    expect(screen.getByRole("button", { name: /Continuar con Google/ })).toBeInTheDocument();
    expect(screen.queryByText(/Ábrelo en/)).not.toBeInTheDocument();
  });

  it.each([
    ["mariachi", "Entra y arma tu mariachi", "Elige hasta 5 canciones y mira cómo te visten. Se guarda en tu cuenta."],
    ["serenade", "Entra a tu serenata", "Pide canciones y ábrelas todas el mismo día."],
    ["default", "Entra a Cántame", "Tu mariachi y tu serenata te esperan en tu cuenta."],
  ] as const)("says what the %s screen is for", (variant, title, text) => {
    render(<LoginPanel variant={variant} userAgent={SAFARI} />);

    expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it("has no welcome label above the title", () => {
    render(<LoginPanel variant="default" userAgent={SAFARI} />);
    expect(screen.queryByText("Bienvenido")).not.toBeInTheDocument();
  });

  it("puts the privacy paragraph under the button, with the notice as a link of its own name", () => {
    render(<LoginPanel variant="default" userAgent={SAFARI} />);

    const button = screen.getByRole("button", { name: /Continuar con Google/ });
    const link = screen.getByRole("link", { name: "aviso de privacidad" });
    expect(link).toHaveAttribute("href", "/privacidad");
    expect(button.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(link.closest("p")).toHaveTextContent("Nunca publicamos nada. Lee el aviso de privacidad.");
  });

  it.each([
    ["email_not_verified", "Tu cuenta de Google no tiene el correo verificado"],
    ["login_rejected", "No pudimos validar tu inicio de sesión"],
    ["server_error", "Hubo un problema de nuestro lado"],
  ] as const)("shows %s as an alert right above the button", (error, text) => {
    render(<LoginPanel variant="default" error={error} userAgent={SAFARI} />);

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent(text);
    const button = screen.getByRole("button", { name: /Continuar con Google/ });
    expect(alert.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("shows no alert when nothing went wrong", () => {
    render(<LoginPanel variant="default" userAgent={SAFARI} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("goes to Google remembering where the person was going", async () => {
    const onBeforeLeave = vi.fn();
    const assign = vi.fn();
    vi.stubGlobal("location", { ...window.location, assign });
    render(<LoginPanel variant="mariachi" onBeforeLeave={onBeforeLeave} userAgent={SAFARI} />);

    await userEvent.click(screen.getByRole("button", { name: /Continuar con Google/ }));

    expect(onBeforeLeave).toHaveBeenCalledTimes(1);
    expect(assign).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});

describe("LoginPanel inside the browser of another app", () => {
  it("tells how to get out of Instagram instead of showing a button that fails", () => {
    render(<LoginPanel variant="mariachi" userAgent={INSTAGRAM} />);

    expect(screen.getByRole("heading", { level: 1, name: "Ábrelo en tu navegador" })).toBeInTheDocument();
    expect(screen.getByText(/Abrir en Safari/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Copiar enlace/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Continuar con Google/ })).not.toBeInTheDocument();
  });

  it("replaces the title, the button and the privacy paragraph, not just the button", () => {
    render(<LoginPanel variant="mariachi" userAgent={INSTAGRAM} />);

    expect(screen.queryByText("Entra y arma")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "aviso de privacidad" })).not.toBeInTheDocument();
    expect(screen.queryByText(/Nunca publicamos nada/)).not.toBeInTheDocument();
  });

  it("gives the two steps as a numbered list", () => {
    render(<LoginPanel variant="default" userAgent={INSTAGRAM} />);

    const steps = screen.getAllByRole("listitem");
    expect(steps).toHaveLength(2);
    expect(steps[0]).toHaveTextContent("1");
    expect(steps[0]).toHaveTextContent("Abre el menú (⋯) de la app.");
    expect(steps[1]).toHaveTextContent("2");
    expect(steps[1]).toHaveTextContent("Elige «Abrir en el navegador» o «Abrir en Safari».");
  });

  it("names the app it knows", () => {
    render(<LoginPanel variant="default" userAgent={INSTAGRAM} />);
    expect(screen.getByText("Google no deja entrar desde Instagram. Son dos toques:")).toBeInTheDocument();
  });

  it("names the three when it cannot tell which app it is", () => {
    render(<LoginPanel variant="default" userAgent={WEBVIEW} />);
    expect(screen.getByText("Google no deja entrar desde Instagram, Facebook o TikTok. Son dos toques:")).toBeInTheDocument();
  });

  it("never locks anybody out: a way to try anyway brings the Google button back", async () => {
    const user = userEvent.setup();
    render(<LoginPanel variant="default" userAgent={INSTAGRAM} />);

    await user.click(screen.getByRole("button", { name: "Intentar de todos modos" }));

    expect(screen.getByRole("button", { name: /Continuar con Google/ })).toBeInTheDocument();
    expect(screen.queryByText(/Ábrelo en/)).not.toBeInTheDocument();
  });

  it("copies the link of the page", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<LoginPanel variant="default" userAgent={INSTAGRAM} />);

    await userEvent.click(screen.getByRole("button", { name: /Copiar enlace/ }));

    expect(writeText).toHaveBeenCalledWith(window.location.href);
  });
});
