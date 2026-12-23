import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { HistoryDetail } from "@/components/history/history-detail";
import { serenadeYear, Shelf } from "@/components/history/shelf";
import { Notice } from "@/components/layout/notice";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useCurrentSeason from "@/hooks/queries/use-current-season";
import useMe from "@/hooks/queries/use-me";
import useSerenadeHistory from "@/hooks/queries/use-serenade-history";
import { describeError } from "@/lib/error-message";
import type { Serenade } from "@/types/serenade";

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
  const { data: season } = useCurrentSeason();
  const [pickedId, setPickedId] = useState<string | null>(null);

  const items = history.data?.items ?? [];
  // The newest one is open until the person picks another
  const newest = items.reduce<(typeof items)[number] | null>(
    (best, s) => (!best || serenadeYear(s) > serenadeYear(best) ? s : best),
    null,
  );
  const selected = items.find((s) => s.id === pickedId) ?? newest;

  /** A disc opens its serenade: the current season in the panel, a past one on its public page */
  function open(serenade: Serenade) {
    if (serenade.season.seasonId === season?.seasonId) void navigate({ to: "/dashboard" });
    else void navigate({ to: "/serenata/$slug", params: { slug: serenade.slug } });
  }

  return (
    <>
      <section className="bg-paper">
        <div className="mx-auto max-w-[1304px] px-5 pt-12 pb-14 sm:px-8 lg:pt-14">
          <h1 className="text-[2.6rem] leading-tight font-extrabold text-ink sm:text-[3.4rem]">
            {t("history.titleLead")} <em className="text-rose">{t("history.titleAccent")}</em>
          </h1>
          <p className="mt-3 max-w-xl text-ink-soft">{t("history.text")}</p>

          <div className="mt-10">
            {history.isPending ? (
              <Skeleton aria-busy className="h-72 rounded-[28px]" />
            ) : history.isError ? (
              <Notice
                title={t("common.errorTitle")}
                action={<Button onClick={() => void history.refetch()}>{t("common.retry")}</Button>}
              >
                {describeError(history.error, t)}
              </Notice>
            ) : items.length === 0 ? (
              <Notice
                title={t("history.empty.title")}
                action={
                  <Link to="/dashboard" className={buttonVariants({ size: "sm" })}>
                    {t("history.empty.cta")}
                  </Link>
                }
              >
                {t("history.empty.text")}
              </Notice>
            ) : (
              // The first click on a disc shows its data below; clicking the one that is already shown opens it
              <Shelf
                serenades={items}
                selectedId={selected?.id ?? ""}
                onSelect={(id) => (selected && id === selected.id ? open(selected) : setPickedId(id))}
              />
            )}
          </div>

          {history.data && history.data.pagination.totalPages > 1 && (
            <nav aria-label={t("history.pagination")} className="mt-10 flex items-center justify-between">
              <Button
                variant="outline"
                size="sm"
                disabled={!history.data.pagination.hasPreviousPage}
                onClick={() => void navigate({ search: { page: page - 1 } })}
              >
                <ChevronLeft />
                {t("history.previous")}
              </Button>
              <p className="text-sm text-ink-soft">{t("history.page", { page, total: history.data.pagination.totalPages })}</p>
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
        </div>
      </section>

      {selected ? (
        <HistoryDetail
          serenade={selected}
          displayName={user?.displayName ?? ""}
          isCurrent={Boolean(season) && selected.season.seasonId === season?.seasonId}
        />
      ) : (
        <div className="flex-1 bg-plum" />
      )}
    </>
  );
}
