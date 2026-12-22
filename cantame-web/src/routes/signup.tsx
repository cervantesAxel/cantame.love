import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { z } from "zod";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import useRegister from "@/hooks/mutations/use-register";
import { describeError } from "@/lib/error-message";
import { isHttpError } from "@/lib/http-error";
import { consumeRedirect } from "@/lib/redirect";
import { browserTimezone } from "@/lib/time";

const NAME_MAX = 100;
const schema = z.object({ displayName: z.string().max(NAME_MAX) });
type FormValues = z.infer<typeof schema>;

export const Route = createFileRoute("/signup")({ component: Signup });

function Signup() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const register = useRegister();
  const {
    register: field,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { displayName: "" } });

  function onSubmit({ displayName }: FormValues) {
    register.mutate(
      { timezone: browserTimezone(), displayName: displayName.trim() || undefined },
      {
        onSuccess: () => {
          const destination = consumeRedirect();
          if (destination) window.location.assign(destination);
          else void navigate({ to: "/dashboard" });
        },
        onError: (error) => {
          // 401: the signup step expired (the cookie lasts a few minutes). 409: the account already exists.
          if (isHttpError(error) && (error.status === 401 || error.status === 409)) {
            toast.error(t("signup.expired"));
            void navigate({ to: "/login" });
          } else {
            toast.error(describeError(error, t));
          }
        },
      },
    );
  }

  return (
    <PageShell className="max-w-xl">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="rounded-[2rem] bg-white p-8 shadow-card sm:p-12">
        <Badge variant="eyebrow">{t("signup.eyebrow")}</Badge>
        <h1 className="mt-5 text-4xl leading-tight font-bold text-ink-900">{t("signup.title")}</h1>
        <p className="mt-3 text-ink-500">{t("signup.text")}</p>

        <div className="mt-8 space-y-2">
          <label htmlFor="displayName" className="text-sm font-semibold text-ink-700">
            {t("signup.displayName")}
          </label>
          <Input
            id="displayName"
            autoComplete="name"
            placeholder={t("signup.displayNamePlaceholder")}
            aria-invalid={Boolean(errors.displayName)}
            {...field("displayName")}
          />
          <p className="text-sm text-ink-400">{t("signup.displayNameHint")}</p>
          {errors.displayName && <p className="text-sm text-rose-700">{t("signup.tooLong", { max: NAME_MAX })}</p>}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button type="submit" variant="rose" size="lg" disabled={register.isPending}>
            {register.isPending && <Spinner />}
            {t("signup.submit")}
          </Button>
          <Button asChild variant="ghost" size="lg">
            <Link to="/">{t("signup.cancel")}</Link>
          </Button>
        </div>
      </form>
    </PageShell>
  );
}
