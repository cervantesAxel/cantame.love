import { createFileRoute, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { meQueryOptions } from "@/hooks/queries/me-query";
import useMe from "@/hooks/queries/use-me";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ context, location }) => {
    const user = await context.queryClient.ensureQueryData(meQueryOptions());
    if (!user) throw redirect({ to: "/login", search: { redirect: location.href } });
  },
  component: Authenticated,
});

function Authenticated() {
  const navigate = useNavigate();
  const { data: user, isFetched } = useMe();

  // The session can end while the page is open (the refresh failed): go to the login instead of showing errors
  useEffect(() => {
    if (isFetched && user === null) void navigate({ to: "/login" });
  }, [isFetched, user, navigate]);

  return user ? <Outlet /> : null;
}
