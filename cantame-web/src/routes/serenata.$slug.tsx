import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { DedicateForm } from "@/components/dedication/dedicate-form";
import { PublicGrid } from "@/components/dedication/public-grid";
import { CtaBand } from "@/components/layout/cta-band";
import { Notice } from "@/components/layout/notice";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import usePublicSerenade from "@/hooks/queries/use-public-serenade";
import useSerenadeDedications from "@/hooks/queries/use-serenade-dedications";
import useInvalidateAt from "@/hooks/use-invalidate-at";
import useNow from "@/hooks/use-now";
import { describeError } from "@/lib/error-message";
import { isHttpError } from "@/lib/http-error";
import { queryKeys } from "@/lib/query-keys";
import { flattenPages } from "@/lib/cursor-pages";
import { formatCountdown, formatDate } from "@/lib/time";

export const Route = createFileRoute("/serenata/$slug")({ component: PublicSerenadePage });

function PublicSerenadePage() {
  const { t } = useTranslation();
  const { slug } = Route.useParams();
  const now = useNow();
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
      <PageShell className="max-w-3xl space-y-6">
        <Skeleton className="h-14 w-2/3" />
        <Skeleton className="h-72 rounded-[28px]" />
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

  const { ownerName, season: current } = serenade.data;
  const shown = flattenPages(dedications.data?.pages).length;

  return (
    <>
      <section className="bg-paper">
        <div className="mx-auto max-w-[1304px] px-5 py-12 sm:px-8 sm:py-14">
          {status === "RECEIVING" ? (
            <div className="mx-auto max-w-2xl">
              <h1 className="text-[2.4rem] leading-tight font-extrabold text-ink sm:text-[3.2rem]">
                {t("public.receiving.titleLead")}{" "}
                <em className="whitespace-nowrap text-rose">{t("public.receiving.titleAccent", { owner: ownerName })}</em>
              </h1>
              <p className="mt-3 text-ink-soft">{t("public.receiving.text")}</p>
              <div className="mt-10">
                <DedicateForm slug={slug} ownerName={ownerName} />
              </div>
            </div>
          ) : (
            <>
              <h1 className="text-[2.6rem] leading-tight font-extrabold text-ink sm:text-[3.8rem]">
                {t("public.headingLead")} <em className="whitespace-nowrap text-rose">{t("public.headingAccent", { owner: ownerName })}</em>
              </h1>
              {status === "CLOSED" && dedications.isSuccess && (
                <p className="mt-2 text-[0.9rem] text-ink-soft">
                  {t("public.opened.subtitle", { count: shown, date: formatDate(current.opensAt) })}
                </p>
              )}
              {serenade.data.description && <p className="mt-3 max-w-xl text-lg text-ink-soft">{serenade.data.description}</p>}
              <div className="mt-8">
                {status === "PREPARING" && (
                  <div className="rounded-[28px] bg-plum p-8 text-mist sm:p-10">
                    <h2 className="text-[1.8rem] leading-tight font-extrabold text-white">{t("public.preparing.title")}</h2>
                    <p className="mt-2 max-w-lg">{t("public.preparing.text", { owner: ownerName })}</p>
                    <p className="mt-6 flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-4">
                      <span className="text-[0.95rem]">{t("public.preparing.countdown")}</span>
                      <span className="font-display text-[3.9rem] leading-none font-extrabold text-white tabular-nums max-[360px]:text-[3.2rem] sm:text-4xl">
                        {formatCountdown(Date.parse(current.opensAt) - now)}
                      </span>
                    </p>
                  </div>
                )}
                {status === "CLOSED" && <PublicGrid query={dedications} />}
              </div>
            </>
          )}
        </div>
      </section>
      <div className="flex-1 bg-paper" />
      <CtaBand />
    </>
  );
}
