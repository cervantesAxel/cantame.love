import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { Pause, Play } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import useListenAll from "@/hooks/use-listen-all";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { planLayout } from "@/lib/card-format";
import { flattenPages } from "@/lib/cursor-pages";
import { describeError } from "@/lib/error-message";
import type { CursorPagination, Page } from "@/types/api";
import type { Dedication } from "@/types/dedication";
import { PublicCard } from "./public-cards";

type DedicationsQuery = UseInfiniteQueryResult<InfiniteData<Page<Dedication, CursorPagination>, string | undefined>, Error>;

/** The dedications the owner chose to show, in the five card formats. The server only sends the visible ones. */
function PublicGrid({ query }: { query: DedicationsQuery }) {
  const { t } = useTranslation();
  const dedications = flattenPages(query.data?.pages);
  // "Escuchar todas" goes through the cards in the order they are shown in, not the order they arrived in
  const plan = planLayout(dedications);
  const listen = useListenAll(plan.map((card) => card.dedication.song));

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
      {/* One song has nothing to go through in order */}
      {plan.length > 1 && (
        <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button variant="outline" size="sm" onClick={listen.listening ? listen.stop : listen.start}>
            {listen.listening ? <Pause /> : <Play />}
            {listen.listening ? t("public.listenAll.stop") : t("public.listenAll.start")}
          </Button>
          <p aria-live="polite" className="text-[0.85rem] text-ink-soft">
            {listen.listening && t("public.listenAll.now", { current: listen.current, total: listen.total })}
          </p>
        </div>
      )}
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-12">
        {plan.map((card) => (
          <PublicCard key={card.dedication.id} card={card} />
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
