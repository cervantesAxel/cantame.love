import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Notice } from "@/components/layout/notice";
import { PageShell } from "@/components/layout/page-shell";
import { PortraitCard } from "@/components/mariachi/portrait-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import useCreatePortrait from "@/hooks/mutations/portrait/use-create-portrait";
import useMyPortraits from "@/hooks/queries/portrait/use-my-portraits";
import { flattenOffsetPages } from "@/lib/offset-pages";
import { describeError } from "@/lib/error-message";

export const Route = createFileRoute("/_authenticated/mariachi/")({ component: MariachiListPage });

function MariachiListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const portraits = useMyPortraits();
  const create = useCreatePortrait();

  const items = flattenOffsetPages(portraits.data?.pages);
  // The one being built and the one already created are both "open": there is only ever one of them
  const active = items.filter((portrait) => portrait.status !== "ARCHIVED");
  const archived = items.filter((portrait) => portrait.status === "ARCHIVED");

  function createOne() {
    create.mutate(undefined, {
      onSuccess: (portrait) => void navigate({ to: "/mariachi/$slug", params: { slug: portrait.slug } }),
      onError: (error) => toast.error(describeError(error, t)),
    });
  }

  const hasItems = items.length > 0;

  return (
    <PageShell className="space-y-10">
      <header className="max-w-2xl">
        <h1 className="text-[2.6rem] leading-tight font-extrabold text-ink sm:text-[3.4rem]">
          {t("mariachi.list.titleLead")} <em className="text-rose">{t("mariachi.list.titleAccent")}</em>
        </h1>
        <p className="mt-2 text-lg text-ink-soft">{t("mariachi.list.text")}</p>
      </header>

      {portraits.isPending ? (
        <div className="space-y-6">
          <Skeleton className="h-96 rounded-[32px]" />
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Skeleton className="h-36 rounded-[28px]" />
            <Skeleton className="h-36 rounded-[28px]" />
          </div>
        </div>
      ) : portraits.isError ? (
        <Notice
          title={t("common.errorTitle")}
          action={<Button onClick={() => void portraits.refetch()}>{t("common.retry")}</Button>}
        >
          {describeError(portraits.error, t)}
        </Notice>
      ) : (
        <>
          {/* Only one can be in construction: it gets the width. With none, the way to make one takes its place. */}
          {active[0] ? (
            <PortraitCard portrait={active[0]} />
          ) : (
            <section className="flex flex-col items-start gap-5 rounded-[32px] bg-white p-6 shadow-soft sm:p-8">
              <div className="max-w-xl">
                <h2 className="text-[1.9rem] leading-tight font-extrabold text-ink sm:text-[2.2rem]">
                  {t(hasItems ? "mariachi.list.startAgain.title" : "mariachi.list.startFirst.title")}
                </h2>
                <p className="mt-2 text-ink-soft">{t(hasItems ? "mariachi.list.startAgain.text" : "mariachi.list.startFirst.text")}</p>
              </div>
              <Button onClick={createOne} disabled={create.isPending}>
                {create.isPending ? <Spinner /> : <Plus />}
                {create.isPending ? t("mariachi.list.creating") : t("mariachi.list.create")}
              </Button>
            </section>
          )}

          {archived.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-[1.9rem] leading-tight font-extrabold text-ink">{t("mariachi.list.archived")}</h2>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {archived.map((portrait) => (
                  <PortraitCard key={portrait.id} portrait={portrait} />
                ))}
              </div>
            </section>
          )}
          {portraits.hasNextPage && (
            <Button variant="outline" onClick={() => void portraits.fetchNextPage()} disabled={portraits.isFetchingNextPage}>
              {t("common.loadMore")}
            </Button>
          )}
        </>
      )}
    </PageShell>
  );
}
