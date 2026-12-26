import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

// The history lives under the serenade now. The route stays so a saved link or an old bookmark still lands somewhere.
export const Route = createFileRoute("/_authenticated/history")({
  validateSearch: z.object({ page: z.number().optional().catch(undefined) }),
  beforeLoad: () => {
    throw redirect({ to: "/dashboard", replace: true });
  },
});
