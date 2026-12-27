import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Tabs } from "radix-ui";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Notice } from "@/components/layout/notice";
import { PageShell } from "@/components/layout/page-shell";
import { ArchivePortrait } from "@/components/mariachi/archive-portrait";
import { NotifyPreference } from "@/components/mariachi/notify-preference";
import { OthersSongsPanel } from "@/components/mariachi/others-songs-panel";
import { OwnSongsPanel } from "@/components/mariachi/own-songs-panel";
import { PortraitDraft } from "@/components/mariachi/portrait-draft";
import { PortraitShare } from "@/components/mariachi/portrait-share";
import { PortraitStoryDialog } from "@/components/mariachi/portrait-story-dialog";
import { SideCard } from "@/components/mariachi/side-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useUpdatePortraitVisibility from "@/hooks/mutations/portrait/use-update-portrait-visibility";
import useMyPortrait from "@/hooks/queries/portrait/use-my-portrait";
import useMe from "@/hooks/queries/use-me";
import { describeError } from "@/lib/error-message";
import { isHttpError } from "@/lib/http-error";
import { OWN_SONGS_LIMIT, visibilityShows, withSideVisible } from "@/lib/mariachi";
import { formatDate } from "@/lib/time";
import type { PortraitAuthor } from "@/types/portrait";

const SAVED_TOAST_MS = 1000;

export const Route = createFileRoute("/_authenticated/mariachi/$slug")({ component: MariachiBuilderPage });

function MariachiBuilderPage() {
  const { t } = useTranslation();
  const { slug } = Route.useParams();
  const portrait = useMyPortrait(slug);
  const updateVisibility = useUpdatePortraitVisibility(slug);
  const { data: user } = useMe();
  const [storyOpen, setStoryOpen] = useState(false);
  const [tab, setTab] = useState<"mine" | "others">("mine");

  if (portrait.isPending) {
    return (
      <PageShell className="space-y-8">
        <Skeleton className="h-14 w-2/3" />
        <div className="grid grid-cols-2 gap-3 sm:gap-6">
          <Skeleton className="h-80 rounded-[28px]" />
          <Skeleton className="h-80 rounded-[28px]" />
        </div>
      </PageShell>
    );
  }

  if (portrait.isError) {
    const missing = isHttpError(portrait.error) && portrait.error.status === 404;
    return (
      <PageShell>
        <Notice
          title={missing ? t("public.notFound.title") : t("common.errorTitle")}
          action={
            missing ? (
              <Button asChild>
                <Link to="/mariachi">{t("mariachi.builder.back")}</Link>
              </Button>
            ) : (
              <Button onClick={() => void portrait.refetch()}>{t("common.retry")}</Button>
            )
          }
        >
          {missing ? t("errors.portraitNotFound") : describeError(portrait.error, t)}
        </Notice>
      </PageShell>
    );
  }

  const data = portrait.data;
  const archived = data.status === "ARCHIVED";

  // Not created yet: this is the creation screen, with no link, no other side and nothing to share
  if (data.status === "DRAFT") {
    return (
      <PageShell className="space-y-8">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-3">
            <Link to="/mariachi">
              <ArrowLeft />
              {t("mariachi.builder.back")}
            </Link>
          </Button>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
            <h1 className="text-[2.4rem] leading-tight font-extrabold text-ink sm:text-[3.2rem]">
              {t("mariachi.builder.titleLead")} <em className="text-rose">{t("mariachi.builder.titleAccent")}</em>
            </h1>
            <Badge variant="muted">{t("mariachi.draft.badge")}</Badge>
          </div>
          <p className="mt-3 max-w-2xl text-ink-soft">{t("mariachi.draft.intro")}</p>
        </div>
        <PortraitDraft portrait={data} />
      </PageShell>
    );
  }

  /** The API keeps one visibility for both; each card has its own switch, which this turns into that one value */
  function setSideVisible(side: PortraitAuthor, visible: boolean) {
    updateVisibility.mutate(withSideVisible(data.visibility, side, visible), {
      // A confirmation of a click, not news: gone before the eye leaves the switch
      onSuccess: () => toast.success(t("mariachi.builder.visibility.saved"), { duration: SAVED_TOAST_MS }),
      onError: (error) => toast.error(describeError(error, t)),
    });
  }

  const tabClass =
    "min-h-11 rounded-full px-3 text-[0.95rem] font-semibold text-ink-soft outline-none transition-colors focus-visible:ring-4 focus-visible:ring-rose/40 data-[state=active]:bg-plum data-[state=active]:text-white";

  return (
    <PageShell className="space-y-8">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-3">
          <Link to="/mariachi">
            <ArrowLeft />
            {t("mariachi.builder.back")}
          </Link>
        </Button>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="text-[2.4rem] leading-tight font-extrabold text-ink sm:text-[3.2rem]">
            {archived ? t("mariachi.builder.archivedTitleLead") : t("mariachi.builder.createdTitleLead")}{" "}
            <em className="text-rose">{archived ? t("mariachi.builder.archivedTitleAccent") : t("mariachi.builder.createdTitleAccent")}</em>
          </h1>
          <Badge variant={archived ? "muted" : "rose"}>{t(archived ? "mariachi.list.statusArchived" : "mariachi.list.statusActive")}</Badge>
        </div>
        {archived && <p className="mt-3 max-w-2xl text-ink-soft">{t("mariachi.builder.archivedNotice")}</p>}
      </div>

      {/* A phone shows one card at a time and the tabs choose; from 1024px both are on the page, side by side */}
      <Tabs.Root value={tab} onValueChange={(value) => setTab(value === "others" ? "others" : "mine")}>
        <Tabs.List aria-label={t("mariachi.builder.tabs.label")} className="grid grid-cols-2 gap-1 rounded-full bg-mist/70 p-1.5 lg:hidden">
          <Tabs.Trigger value="mine" className={tabClass}>
            {t("mariachi.builder.tabs.mine")}{" "}
            <span className="font-normal">
              {data.self.songCount}/{OWN_SONGS_LIMIT}
            </span>
          </Tabs.Trigger>
          <Tabs.Trigger value="others" className={tabClass}>
            {t("mariachi.builder.tabs.others")} <span className="font-normal">{data.others.songCount}</span>
          </Tabs.Trigger>
        </Tabs.List>

        {/* grid-cols-1 is minmax(0, 1fr): without it the widest thing inside a panel (the share buttons) widens the whole column on a phone */}
        <div className="mt-5 grid grid-cols-1 items-stretch gap-6 lg:mt-0 lg:grid-cols-2">
          <Tabs.Content value="mine" forceMount tabIndex={-1} className="flex flex-col max-lg:data-[state=inactive]:hidden">
            <SideCard
              mine
              side={data.self}
              archived={archived}
              visible={visibilityShows(data.visibility, "SELF")}
              visibilityPending={updateVisibility.isPending}
              onVisibleChange={(visible) => setSideVisible("SELF", visible)}
              note={data.sealedAt && !archived ? t("mariachi.builder.stage.sealedOn", { date: formatDate(data.sealedAt) }) : undefined}
              className="flex-1"
            >
              {/* Created: the own songs are sealed, so they are only read here */}
              <OwnSongsPanel slug={slug} locked />
            </SideCard>
          </Tabs.Content>
          <Tabs.Content value="others" forceMount tabIndex={-1} className="flex flex-col max-lg:data-[state=inactive]:hidden">
            <SideCard
              mine={false}
              side={data.others}
              archived={archived}
              visible={visibilityShows(data.visibility, "OTHERS")}
              visibilityPending={updateVisibility.isPending}
              onVisibleChange={(visible) => setSideVisible("OTHERS", visible)}
              className="flex-1"
            >
              <PortraitShare url={data.url} archived={archived} onStory={() => setStoryOpen(true)} />
              <OthersSongsPanel slug={slug} locked={archived} />
            </SideCard>
          </Tabs.Content>
        </div>
      </Tabs.Root>

      {/* The two things that are said once: the email, and finishing it. A finished mariachi has neither. */}
      {!archived && (
        <section aria-label={t("mariachi.builder.settings")} className="rounded-[28px] border border-plum/15 p-5 sm:p-6 lg:grid lg:grid-cols-2">
          <div className="lg:pr-8">
            <NotifyPreference />
          </div>
          <div className="mt-5 border-t border-plum/10 pt-5 lg:mt-0 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <ArchivePortrait slug={slug} />
          </div>
        </section>
      )}

      <PortraitStoryDialog
        open={storyOpen}
        onOpenChange={setStoryOpen}
        slug={slug}
        ownerName={user?.displayName.trim().split(/\s+/)[0] ?? ""}
        url={data.url}
        result={
          archived
            ? { self: data.self.look, others: data.others.look, selfSongs: data.self.songCount, othersSongs: data.others.songCount }
            : undefined
        }
      />
    </PageShell>
  );
}
