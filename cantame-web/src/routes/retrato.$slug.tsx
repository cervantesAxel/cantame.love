import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Notice } from "@/components/layout/notice";
import { PageShell } from "@/components/layout/page-shell";
import { ContributePanel } from "@/components/mariachi/contribute-panel";
import { MakeYourOwn } from "@/components/mariachi/make-your-own";
import { MariachiStage } from "@/components/mariachi/mariachi-stage";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import usePublicPortrait from "@/hooks/queries/portrait/use-public-portrait";
import { describeError } from "@/lib/error-message";
import { isHttpError } from "@/lib/http-error";
import type { PublicPortraitSide } from "@/types/portrait";

export const Route = createFileRoute("/retrato/$slug")({ component: PublicPortraitPage });

function PublicPortraitPage() {
  const { t } = useTranslation();
  const { slug } = Route.useParams();
  const portrait = usePublicPortrait(slug);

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
          title={missing ? t("mariachi.public.notFound.title") : t("common.errorTitle")}
          action={
            missing ? (
              <Button asChild>
                <Link to="/">{t("notFound.back")}</Link>
              </Button>
            ) : (
              <Button onClick={() => void portrait.refetch()}>{t("common.retry")}</Button>
            )
          }
        >
          {missing ? t("mariachi.public.notFound.text") : describeError(portrait.error, t)}
        </Notice>
      </PageShell>
    );
  }

  const { ownerName, status, acceptsSongs, youContributed, self, others } = portrait.data;

  return (
    <PageShell className="max-w-4xl space-y-10">
      <header>
        <h1 className="text-[2.4rem] leading-tight font-extrabold text-ink sm:text-[3.4rem]">
          {t("mariachi.public.headingLead")} <em className="whitespace-nowrap text-rose">{t("mariachi.public.headingAccent", { owner: ownerName })}</em>
        </h1>
        <p className="mt-3 max-w-xl text-lg text-ink-soft">
          {status === "ARCHIVED" ? t("mariachi.public.archivedText", { owner: ownerName }) : t("mariachi.public.text", { owner: ownerName })}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        <Stage side={self} titleKey="mariachi.public.mine" ownerName={ownerName} />
        <Stage side={others} titleKey="mariachi.public.others" ownerName={ownerName} />
      </div>

      {acceptsSongs ? (
        <ContributePanel slug={slug} ownerName={ownerName} youContributed={youContributed} hidden={self === null && others === null} />
      ) : (
        <p className="rounded-2xl bg-blush px-5 py-4 text-rose">{t("mariachi.public.closed")}</p>
      )}
      <MakeYourOwn />
    </PageShell>
  );
}

/** A side the owner does not show is a generic figure that keeps hopping, so the page never looks broken */
function Stage({ side, titleKey, ownerName }: { side: PublicPortraitSide | null; titleKey: string; ownerName: string }) {
  const { t } = useTranslation();
  const title = t(titleKey, { owner: ownerName });
  return (
    <MariachiStage
      title={title}
      look={side?.look ?? null}
      figureLabel={side ? title : t("mariachi.genericLabel")}
      stand={side === null || side.look === null}
      footer={
        side === null
          ? t("mariachi.public.hidden", { owner: ownerName })
          : side.songCount === 0
            ? t("mariachi.public.empty")
            : t("mariachi.builder.stage.songs", { count: side.songCount })
      }
    />
  );
}
