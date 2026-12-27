import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { LoginPanel } from "@/components/auth/login-panel";
import { LoginStage } from "@/components/auth/login-stage";
import { PageShell } from "@/components/layout/page-shell";
import { StatusCard } from "@/components/layout/status-card";
import { loginVariant } from "@/lib/login-variant";
import { rememberRedirect } from "@/lib/redirect";
import { loadUserOrNull } from "@/lib/session";

const searchSchema = z.object({
  // Reasons the API gives when the Google round trip does not end well
  error: z.enum(["email_not_verified", "login_rejected", "server_error"]).optional().catch(undefined),
  redirect: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/login")({
  validateSearch: searchSchema,
  beforeLoad: async ({ context, search }) => {
    const user = await loadUserOrNull(context.queryClient);
    if (user) throw redirect({ href: search.redirect?.startsWith("/") ? search.redirect : "/dashboard" });
  },
  component: Login,
});

function Login() {
  const { error, redirect: destination } = Route.useSearch();
  const variant = loginVariant(destination);

  return (
    // main is a flex column: growing and centring puts the card in the middle of what is left between header and footer
    <PageShell className="flex flex-1 flex-col justify-center">
      {/* The same card as "Tus mariachis": the drawing on the lilac panel, what to do on the other side */}
      <StatusCard stage={<LoginStage variant={variant} />}>
        <LoginPanel variant={variant} error={error} onBeforeLeave={() => rememberRedirect(destination)} />
      </StatusCard>
    </PageShell>
  );
}
