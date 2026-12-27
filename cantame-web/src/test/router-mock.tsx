import type { ReactNode } from "react";

let pathname = "/";

/** The path the mocked router says it is at, for the tests of what changes by page. Put it back to "/" afterwards. */
export function setMockPathname(path: string): void {
  pathname = path;
}

type LinkProps = { children?: ReactNode; to: string; search?: { redirect?: string }; hash?: string; className?: string };

/**
 * A router that only draws links, for tests that care about where a link goes. A link with a login redirect shows as
 * "/login?redirect=/x" and one with an anchor as "/#x". Spread it into vi.mock("@tanstack/react-router", ...).
 */
export const routerMock = {
  Link: ({ children, to, search, hash, className }: LinkProps) => (
    <a className={className} href={`${to}${search?.redirect ? `?redirect=${search.redirect}` : ""}${hash ? `#${hash}` : ""}`}>
      {children}
    </a>
  ),
  useNavigate: () => () => undefined,
  useRouterState: ({ select }: { select: (state: { location: { pathname: string } }) => unknown }) => select({ location: { pathname } }),
};
