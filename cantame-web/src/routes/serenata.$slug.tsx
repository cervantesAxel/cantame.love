import { createFileRoute, Link } from "@tanstack/react-router";
import { ChefHat } from "lucide-react";
import { useTranslation } from "react-i18next";
import { DedicateForm } from "@/components/dedication/dedicate-form";
import { DedicationList } from "@/components/dedication/dedication-list";
import { Notice } from "@/components/layout/notice";
import { PageShell } from "@/components/layout/page-shell";
import { Countdown } from "@/components/serenade/countdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import usePublicSerenade from "@/hooks/queries/use-public-serenade";
import useSerenadeDedications from "@/hooks/queries/use-serenade-dedications";
import useInvalidateAt from "@/hooks/use-invalidate-at";
import { describeError } from "@/lib/error-message";
import { isHttpError } from "@/lib/http-error";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/serenata/$slug")({ component: PublicSerenadePage });

function PublicSerenadePage() {
  const { t } = useTranslation();
  const { slug } = Route.useParams();
  const serenade = usePublicSerenade(slug);
  const isOpen = serenade.data?.status === "CLOSED";
  const dedications = useSerenadeDedications(slug, isOpen);

  const status = serenade.data?.status;
  const season = serenade.data?.season;
  useInvalidateAt(status === "RECEIVING" ? season?.receivingEndsAt : status === "PREPARING" ? season?.opensAt : null, [
    queryKeys.serenade.public(slug),
  ]);

  if (serenade.isPending) {
    return (
      <PageShell className="max-w-2xl space-y-6">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-72 rounded-[2rem]" />
      </PageShell>
    );
  }

  if (serenade.isError) {
    const missing = isHttpError(serenade.error) && serenade.error.status === 404;
    return (
      <PageShell>
        <Notice
          title={missing ? t("public.notFound.title") : t("common.errorTitle")}
          action={
            missing ? (
              <Button asChild>
                <Link to="/">{t("notFound.back")}</Link>
              </Button>
            ) : (
              <Button onClick={() => void serenade.refetch()}>{t("common.retry")}</Button>
            )
          }
        >
          {missing ? t("public.notFound.text") : describeError(serenade.error, t)}
        </Notice>
      </PageShell>
    );
  }

  const { ownerName } = serenade.data;

  return (
    <PageShell className="max-w-2xl">
      <Badge variant="eyebrow">{t("public.eyebrow")}</Badge>
      <h1 className="mt-5 text-4xl leading-tight font-bold text-ink-900 sm:text-5xl">
        {serenade.data.status === "CLOSED"
          ? t("public.opened.title", { owner: ownerName })
          : t("public.receiving.title", { owner: ownerName })}
      </h1>
      {serenade.data.description && <p className="mt-3 text-lg text-ink-500">{serenade.data.description}</p>}

      <div className="mt-10">
        {serenade.data.status === "RECEIVING" && <DedicateForm slug={slug} ownerName={ownerName} />}

        {serenade.data.status === "PREPARING" && (
          <div className="rounded-[2rem] bg-white p-8 text-center shadow-card">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-blush-100 text-rose-500">
              <ChefHat className="size-6" />
            </span>
            <h2 className="mt-5 font-display text-3xl font-bold text-ink-900">{t("public.preparing.title")}</h2>
            <p className="mx-auto mt-2 max-w-md text-ink-500">{t("public.preparing.text", { owner: ownerName })}</p>
            <div className="mt-6">
              <Countdown target={serenade.data.season.opensAt} label={t("public.preparing.countdown")} />
            </div>
          </div>
        )}

        {serenade.data.status === "CLOSED" && <DedicationList query={dedications} mode="public" />}
      </div>
    </PageShell>
  );
}
