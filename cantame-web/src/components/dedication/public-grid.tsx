import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { cardFormat } from "@/lib/card-format";
import { flattenPages } from "@/lib/cursor-pages";
import { describeError } from "@/lib/error-message";
import type { CursorPagination, Page } from "@/types/api";
import type { Dedication } from "@/types/dedication";
import { PublicCard } from "./public-cards";

type DedicationsQuery = UseInfiniteQueryResult<InfiniteData<Page<Dedication, CursorPagination>, string | undefined>, Error>;

/** The dedications the owner chose to show, in the five card formats. The server only sends the visible ones. */
function PublicGrid({ query }: { query: DedicationsQuery }) {
  const { t } = useTranslation();

  if (query.isPending) {
    return (
      <div aria-busy className="grid gap-5 md:grid-cols-2 lg:grid-cols-12">
        <Skeleton className="h-64 rounded-[28px] md:col-span-2 lg:col-span-7" />
        <Skeleton className="h-64 rounded-[28px] lg:col-span-5" />
      </div>
    );
  }

  if (query.isError) {
    return (
      <div role="alert" className="rounded-[28px] bg-blush p-8 text-center">
        <p className="text-rose">{describeError(query.error, t)}</p>
        <Button className="mt-4" variant="outline" size="sm" onClick={() => void query.refetch()}>
          {t("common.retry")}
        </Button>
      </div>
    );
  }

  const dedications = flattenPages(query.data?.pages);
  if (dedications.length === 0) {
    return (
      <div className="rounded-[28px] bg-blush p-10 text-center">
        <p className="font-display text-2xl font-bold text-ink">{t("dedication.empty.title")}</p>
        <p className="mt-1 text-ink-soft">{t("dedication.empty.public")}</p>
      </div>
    );
  }

  return (
    <div>
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-12">
        {dedications.map((dedication, index) => (
          <PublicCard key={dedication.id} dedication={dedication} format={cardFormat(index)} />
        ))}
      </ul>
      {query.hasNextPage && (
        <div className="mt-8 text-center">
          <Button variant="outline" disabled={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
            {query.isFetchingNextPage && <Spinner />}
            {t("common.loadMore")}
          </Button>
        </div>
      )}
    </div>
  );
}

export { PublicGrid };
