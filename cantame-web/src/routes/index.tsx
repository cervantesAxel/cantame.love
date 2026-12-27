import { createFileRoute, redirect } from "@tanstack/react-router";
import { Landing } from "@/components/landing/landing";
import { currentSeasonQueryOptions } from "@/hooks/queries/use-current-season";
import { consumeRedirect } from "@/lib/redirect";
import { loadUserOrNull } from "@/lib/session";

export const Route = createFileRoute("/")({
  // The API sends everybody back to "/" after a Google login. If the person was on their way somewhere
  // (a protected page they opened while logged out), take them there now that the session exists.
  beforeLoad: async ({ context }) => {
    // Which page this is depends on the season, so it is asked for together with the session: the landing then
    // paints once, with the right one. prefetchQuery never throws; without the answer the page falls back to the mariachi.
    const [user] = await Promise.all([loadUserOrNull(context.queryClient), context.queryClient.prefetchQuery(currentSeasonQueryOptions())]);
    const destination = user ? consumeRedirect() : null;
    if (destination) throw redirect({ href: destination });
  },
  component: Landing,
});

