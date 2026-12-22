import { createFileRoute, redirect } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { GoogleButton } from "@/components/auth/google-button";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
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
  const { t } = useTranslation();
  const { error, redirect: destination } = Route.useSearch();

  return (
    <PageShell className="max-w-xl">
      <div className="rounded-[2rem] bg-white p-8 text-center shadow-card sm:p-12">
        <Badge variant="eyebrow">{t("login.eyebrow")}</Badge>
        <h1 className="mt-5 text-4xl leading-tight font-bold text-ink-900">{t("login.title")}</h1>
        <p className="mx-auto mt-3 max-w-sm text-ink-500">{t("login.text")}</p>

        {error && (
          <p role="alert" className="mt-6 rounded-2xl bg-blush-100 px-4 py-3 text-sm text-rose-700">
            {t(`login.errors.${error}`)}
          </p>
        )}

        <GoogleButton className="mt-8 w-full" onBeforeLeave={() => rememberRedirect(destination)} />
        <p className="mt-5 text-xs text-ink-400">{t("login.privacy")}</p>
      </div>
    </PageShell>
  );
}
