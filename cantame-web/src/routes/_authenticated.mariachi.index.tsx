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
import { ACTIVE_PORTRAITS_LIMIT } from "@/lib/mariachi";

export const Route = createFileRoute("/_authenticated/mariachi/")({ component: MariachiListPage });

function MariachiListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const portraits = useMyPortraits();
  const create = useCreatePortrait();

  const items = flattenOffsetPages(portraits.data?.pages);
  const active = items.filter((portrait) => portrait.status === "ACTIVE");
  const archived = items.filter((portrait) => portrait.status === "ARCHIVED");
  const atLimit = active.length >= ACTIVE_PORTRAITS_LIMIT;

  function createOne() {
    create.mutate(undefined, {
      onSuccess: (portrait) => void navigate({ to: "/mariachi/$slug", params: { slug: portrait.slug } }),
      onError: (error) => toast.error(describeError(error, t)),
    });
  }

  return (
    <PageShell className="space-y-10">
      <header className="max-w-2xl">
        <h1 className="text-[2.6rem] leading-tight font-extrabold text-ink sm:text-[3.4rem]">
          {t("mariachi.list.titleLead")} <em className="text-rose">{t("mariachi.list.titleAccent")}</em>
        </h1>
        <p className="mt-3 text-lg text-ink-soft">{t("mariachi.list.text")}</p>
        <div className="mt-6">
          <Button onClick={createOne} disabled={atLimit || create.isPending || portraits.isPending}>
            {create.isPending ? <Spinner /> : <Plus />}
            {create.isPending ? t("mariachi.list.creating") : t("mariachi.list.create")}
          </Button>
          {atLimit && <p className="mt-3 text-sm text-ink-soft">{t("mariachi.list.limit", { count: ACTIVE_PORTRAITS_LIMIT })}</p>}
        </div>
      </header>

      {portraits.isPending ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((card) => (
            <Skeleton key={card} className="h-80 rounded-[28px]" />
          ))}
        </div>
      ) : portraits.isError ? (
        <Notice
          title={t("common.errorTitle")}
          action={<Button onClick={() => void portraits.refetch()}>{t("common.retry")}</Button>}
        >
          {describeError(portraits.error, t)}
        </Notice>
      ) : items.length === 0 ? (
        <p className="max-w-xl text-ink-soft">{t("mariachi.list.empty")}</p>
      ) : (
        <>
          {active.length > 0 && <PortraitGroup title={t("mariachi.list.active")} portraits={active} />}
          {archived.length > 0 && <PortraitGroup title={t("mariachi.list.archived")} portraits={archived} />}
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

function PortraitGroup({ title, portraits }: { title: string; portraits: Parameters<typeof PortraitCard>[0]["portrait"][] }) {
  return (
    <section className="space-y-4">
      <h2 className="font-display text-2xl font-bold text-ink">{title}</h2>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {portraits.map((portrait) => (
          <PortraitCard key={portrait.id} portrait={portrait} />
        ))}
      </div>
    </section>
  );
}
