import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { Inbox } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import useUpdateDedicationVisibility from "@/hooks/mutations/use-update-dedication-visibility";
import { flattenPages } from "@/lib/cursor-pages";
import { describeError } from "@/lib/error-message";
import type { CursorPagination, Page } from "@/types/api";
import type { Dedication } from "@/types/dedication";
import { toast } from "sonner";
import { DedicationCard } from "./dedication-card";

type DedicationsQuery = UseInfiniteQueryResult<InfiniteData<Page<Dedication, CursorPagination>, string | undefined>, Error>;

type DedicationListProps = {
  query: DedicationsQuery;
  /** owner: shows the visibility switch on each card */
  mode: "owner" | "public";
};

function DedicationList({ query, mode }: DedicationListProps) {
  const { t } = useTranslation();
  const updateVisibility = useUpdateDedicationVisibility();

  if (query.isPending) {
    return (
      <div className="space-y-4" aria-busy>
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} className="h-36 rounded-[1.75rem]" />
        ))}
      </div>
    );
  }

  if (query.isError) {
    return (
      <div role="alert" className="rounded-3xl bg-blush-100 p-6 text-center">
        <p className="text-rose-700">{describeError(query.error, t)}</p>
        <Button className="mt-4" variant="outline" size="sm" onClick={() => void query.refetch()}>
          {t("common.retry")}
        </Button>
      </div>
    );
  }

  const dedications = flattenPages(query.data?.pages);

  if (dedications.length === 0) {
    return (
      <div className="rounded-[2rem] border border-dashed border-rose-300 bg-white/60 p-10 text-center">
        <Inbox aria-hidden className="mx-auto size-8 text-rose-400" />
        <p className="mt-3 font-display text-xl font-bold text-ink-900">{t("dedication.empty.title")}</p>
        <p className="mt-1 text-ink-500">{mode === "owner" ? t("dedication.empty.owner") : t("dedication.empty.public")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ul className="space-y-4">
        {dedications.map((dedication) => (
          <DedicationCard
            key={dedication.id}
            dedication={dedication}
            visibilityPending={updateVisibility.isPending && updateVisibility.variables?.id === dedication.id}
            onVisibilityChange={
              mode === "owner"
                ? (visible) =>
                    updateVisibility.mutate(
                      { id: dedication.id, status: visible ? "VISIBLE" : "HIDDEN" },
                      { onError: (error) => toast.error(describeError(error, t)) },
                    )
                : undefined
            }
          />
        ))}
      </ul>

      {query.hasNextPage && (
        <div className="text-center">
          <Button variant="outline" disabled={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
            {query.isFetchingNextPage && <Spinner />}
            {t("common.loadMore")}
          </Button>
        </div>
      )}
    </div>
  );
}

export { DedicationList };
