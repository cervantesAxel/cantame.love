import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ImagePlus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Notice } from "@/components/layout/notice";
import { PageShell } from "@/components/layout/page-shell";
import { ArchivePortrait } from "@/components/mariachi/archive-portrait";
import { MariachiStage } from "@/components/mariachi/mariachi-stage";
import { NotifyPreference } from "@/components/mariachi/notify-preference";
import { OthersSongsPanel } from "@/components/mariachi/others-songs-panel";
import { OwnSongsPanel } from "@/components/mariachi/own-songs-panel";
import { PortraitStoryDialog } from "@/components/mariachi/portrait-story-dialog";
import { VisibilityPicker } from "@/components/mariachi/visibility-picker";
import { ShareLink } from "@/components/serenade/share-link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useUpdatePortraitVisibility from "@/hooks/mutations/portrait/use-update-portrait-visibility";
import useMyPortrait from "@/hooks/queries/portrait/use-my-portrait";
import useMe from "@/hooks/queries/use-me";
import { describeError } from "@/lib/error-message";
import { isHttpError } from "@/lib/http-error";
import type { PortraitSideDetail } from "@/types/portrait";

const SAVED_TOAST_MS = 1000;

export const Route = createFileRoute("/_authenticated/mariachi/$slug")({ component: MariachiBuilderPage });

function MariachiBuilderPage() {
  const { t } = useTranslation();
  const { slug } = Route.useParams();
  const portrait = useMyPortrait(slug);
  const updateVisibility = useUpdatePortraitVisibility(slug);
  const { data: user } = useMe();
  const [storyOpen, setStoryOpen] = useState(false);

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

  return (
    <PageShell className="space-y-10">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-3">
          <Link to="/mariachi">
            <ArrowLeft />
            {t("mariachi.builder.back")}
          </Link>
        </Button>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="text-[2.4rem] leading-tight font-extrabold text-ink sm:text-[3.2rem]">
            {archived ? t("mariachi.builder.archivedTitleLead") : t("mariachi.builder.titleLead")}{" "}
            <em className="text-rose">{archived ? t("mariachi.builder.archivedTitleAccent") : t("mariachi.builder.titleAccent")}</em>
          </h1>
          <Badge variant={archived ? "muted" : "rose"}>{t(archived ? "mariachi.list.statusArchived" : "mariachi.list.statusActive")}</Badge>
        </div>
        {archived && <p className="mt-3 max-w-2xl text-ink-soft">{t("mariachi.builder.archivedNotice")}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        <Stage side={data.self} mine archived={archived} />
        <Stage side={data.others} mine={false} archived={archived} />
      </div>

      {/* grid-cols-1 is minmax(0, 1fr): without it a long unbreakable link would widen the whole column */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">
        <OwnSongsPanel slug={slug} locked={archived} />
        <div className="space-y-8">
          <section className="space-y-4 rounded-[28px] bg-paper p-5 sm:p-7">
            <div>
              <h2 className="font-display text-2xl font-bold text-ink">{t(archived ? "mariachi.builder.share.titleDone" : "mariachi.builder.share.title")}</h2>
              <p className="mt-1 text-[0.92rem] text-ink-soft">
                {archived ? t("mariachi.builder.share.locked") : t("mariachi.builder.share.text")}
              </p>
            </div>
            <VisibilityPicker
              embedded
              value={data.visibility}
              disabled={updateVisibility.isPending}
              onChange={(visibility) =>
                updateVisibility.mutate(visibility, {
                  // A confirmation of a click, not news: gone before the eye leaves the button
                  onSuccess: () => toast.success(t("mariachi.builder.visibility.saved"), { duration: SAVED_TOAST_MS }),
                  onError: (error) => toast.error(describeError(error, t)),
                })
              }
            />
            <ShareLink
              url={data.url}
              texts={{
                nativeTitle: t("mariachi.builder.share.nativeTitle"),
                nativeText: t("mariachi.builder.share.nativeText"),
                whatsappText: t("mariachi.builder.share.whatsappText", { url: data.url }),
              }}
            />
            <Button type="button" variant="soft" onClick={() => setStoryOpen(true)} className="w-full sm:w-auto">
              <ImagePlus />
              {t(archived ? "mariachi.builder.share.resultStory" : "dashboard.hero.story")}
            </Button>
          </section>
          {!archived && <NotifyPreference />}
          <OthersSongsPanel slug={slug} locked={archived} />
        </div>
      </div>

      {!archived && <ArchivePortrait slug={slug} />}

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

function Stage({ side, mine, archived }: { side: PortraitSideDetail; mine: boolean; archived: boolean }) {
  const { t } = useTranslation();
  const title = t(mine ? "mariachi.builder.stage.mine" : "mariachi.builder.stage.others");
  return (
    <MariachiStage
      title={title}
      hint={archived ? undefined : t(mine ? "mariachi.builder.stage.mineHint" : "mariachi.builder.stage.othersHint")}
      look={side.look}
      figureLabel={title}
      footer={
        side.songCount === 0 ? t("mariachi.builder.stage.empty") : t("mariachi.builder.stage.songs", { count: side.songCount })
      }
    />
  );
}
