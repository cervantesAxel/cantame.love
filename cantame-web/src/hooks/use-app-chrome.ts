import { useRouterState } from "@tanstack/react-router";
import useMe from "@/hooks/queries/use-me";

/** The public page of a serenade is for visitors: it has no account button and no app navigation */
function useIsPublicPage(): boolean {
  return useRouterState({ select: (state) => state.location.pathname.startsWith("/serenata/") });
}

/** The bar at the bottom of the phone: for the person who is logged in, and never on the public page */
function useShowBottomNav(): boolean {
  const { data: user } = useMe();
  const isPublic = useIsPublicPage();
  return Boolean(user) && !isPublic;
}

export { useIsPublicPage, useShowBottomNav };
