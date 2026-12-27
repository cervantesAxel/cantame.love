import { useRouterState } from "@tanstack/react-router";
import useMe from "@/hooks/queries/use-me";

/** The public pages (a serenade, a mariachi) are for visitors: they have no account button and no app navigation */
function useIsPublicPage(): boolean {
  return useRouterState({ select: (state) => /^\/(serenata|retrato)\//.test(state.location.pathname) });
}

/** The way in is not offered on the page that is the way in */
function useIsLoginPage(): boolean {
  return useRouterState({ select: (state) => state.location.pathname === "/login" });
}

/** The bar at the bottom of the phone: for the person who is logged in, and never on the public page */
function useShowBottomNav(): boolean {
  const { data: user } = useMe();
  const isPublic = useIsPublicPage();
  return Boolean(user) && !isPublic;
}

export { useIsLoginPage, useIsPublicPage, useShowBottomNav };
