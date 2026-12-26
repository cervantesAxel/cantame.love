import { useRouterState } from "@tanstack/react-router";
import useMe from "@/hooks/queries/use-me";

/** The public pages (a serenade, a mariachi) are for visitors: they have no account button and no app navigation */
function useIsPublicPage(): boolean {
  return useRouterState({ select: (state) => /^\/(serenata|retrato)\//.test(state.location.pathname) });
}

/** The bar at the bottom of the phone: for the person who is logged in, and never on the public page */
function useShowBottomNav(): boolean {
  const { data: user } = useMe();
  const isPublic = useIsPublicPage();
  return Boolean(user) && !isPublic;
}

export { useIsPublicPage, useShowBottomNav };
