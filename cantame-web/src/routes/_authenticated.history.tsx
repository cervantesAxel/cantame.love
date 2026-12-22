import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { Notice } from "@/components/layout/notice";
import { PageShell } from "@/components/layout/page-shell";
import { SerenadeSummary } from "@/components/serenade/serenade-summary";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useMe from "@/hooks/queries/use-me";
import useSerenadeHistory from "@/hooks/queries/use-serenade-history";
import { describeError } from "@/lib/error-message";

export const Route = createFileRoute("/_authenticated/history")({
  validateSearch: z.object({ page: z.number().int().min(1).catch(1).default(1) }),
  component: History,
});

function History() {
  const { t } = useTranslation();
  const { page } = Route.useSearch();
  const navigate = Route.useNavigate();
  const history = useSerenadeHistory(page);
  const { data: user } = useMe();

  return (
    <PageShell className="max-w-3xl">
      <h1 className="font-display text-4xl font-bold text-ink-900">{t("history.title")}</h1>
      <p className="mt-2 text-ink-500">{t("history.text")}</p>

      <div className="mt-8">
        {history.isPending ? (
          <div className="space-y-4" aria-busy>
            {[0, 1, 2].map((row) => (
              <Skeleton key={row} className="h-24 rounded-[1.75rem]" />
            ))}
          </div>
        ) : history.isError ? (
          <Notice
            title={t("common.errorTitle")}
            action={<Button onClick={() => void history.refetch()}>{t("common.retry")}</Button>}
          >
            {describeError(history.error, t)}
          </Notice>
        ) : history.data.items.length === 0 ? (
          <Notice title={t("history.empty.title")}>{t("history.empty.text")}</Notice>
        ) : (
          <>
            <ul className="space-y-4">
              {history.data.items.map((serenade) => (
                <SerenadeSummary key={serenade.id} serenade={serenade} displayName={user?.displayName ?? ""} />
              ))}
            </ul>

            {history.data.pagination.totalPages > 1 && (
              <nav aria-label={t("history.pagination")} className="mt-8 flex items-center justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!history.data.pagination.hasPreviousPage}
                  onClick={() => void navigate({ search: { page: page - 1 } })}
                >
                  <ChevronLeft />
                  {t("history.previous")}
                </Button>
                <p className="text-sm text-ink-500">
                  {t("history.page", { page, total: history.data.pagination.totalPages })}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!history.data.pagination.hasNextPage}
                  onClick={() => void navigate({ search: { page: page + 1 } })}
                >
                  {t("history.next")}
                  <ChevronRight />
                </Button>
              </nav>
            )}
          </>
        )}
      </div>
    </PageShell>
  );
}
