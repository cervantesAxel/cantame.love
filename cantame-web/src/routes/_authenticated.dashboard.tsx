import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { DedicationList } from "@/components/dedication/dedication-list";
import { Notice } from "@/components/layout/notice";
import { PageShell } from "@/components/layout/page-shell";
import { Countdown } from "@/components/serenade/countdown";
import { CreateSerenadeCard } from "@/components/serenade/create-serenade-card";
import { OwnerPanel } from "@/components/serenade/owner-panel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useCurrentSeason from "@/hooks/queries/use-current-season";
import useMe from "@/hooks/queries/use-me";
import useMyDedications from "@/hooks/queries/use-my-dedications";
import useMySerenade from "@/hooks/queries/use-my-serenade";
import useNow from "@/hooks/use-now";
import { describeError } from "@/lib/error-message";
import { seasonPhase } from "@/lib/season";

export const Route = createFileRoute("/_authenticated/dashboard")({ component: Dashboard });

function Dashboard() {
  const { t } = useTranslation();
  const { data: user } = useMe();
  const serenade = useMySerenade();
  const season = useCurrentSeason();
  const now = useNow();
  const isOpen = serenade.data?.status === "CLOSED";
  const dedications = useMyDedications(isOpen);

  if (serenade.isPending || season.isPending) {
    return (
      <PageShell className="max-w-3xl space-y-6">
        <Skeleton className="h-64 rounded-[2rem]" />
      </PageShell>
    );
  }

  if (serenade.isError) {
    return (
      <PageShell>
        <Notice
          title={t("common.errorTitle")}
          action={<Button onClick={() => void serenade.refetch()}>{t("common.retry")}</Button>}
        >
          {describeError(serenade.error, t)}
        </Notice>
      </PageShell>
    );
  }

  const mine = serenade.data;
  const current = season.data;

  return (
    <PageShell className="max-w-3xl space-y-10">
      {mine && user ? (
        <>
          <OwnerPanel serenade={mine} displayName={user.displayName} />
          {isOpen && (
            <section aria-labelledby="my-dedications" className="space-y-5">
              <h2 id="my-dedications" className="font-display text-3xl font-bold text-ink-900">
                {t("dashboard.dedications.title")}
              </h2>
              <p className="text-ink-500">{t("dashboard.dedications.text")}</p>
              <DedicationList query={dedications} mode="owner" />
            </section>
          )}
        </>
      ) : !current ? (
        <Notice title={t("dashboard.noSeason.title")}>{t("dashboard.noSeason.text")}</Notice>
      ) : seasonPhase(current, now) === "receiving" ? (
        <CreateSerenadeCard />
      ) : seasonPhase(current, now) === "upcoming" ? (
        <Notice title={t("dashboard.upcoming.title")}>
          {t("dashboard.upcoming.text")}
          <span className="mt-6 block">
            <Countdown target={current.startsAt} label={t("dashboard.upcoming.countdown")} />
          </span>
        </Notice>
      ) : (
        <Notice title={t("dashboard.late.title")}>{t("dashboard.late.text")}</Notice>
      )}
    </PageShell>
  );
}
