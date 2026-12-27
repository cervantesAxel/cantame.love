import { Link } from "@tanstack/react-router";
import { ChevronRight, Share2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { StatusCard } from "@/components/layout/status-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useMyPortrait from "@/hooks/queries/portrait/use-my-portrait";
import useShareLink from "@/hooks/use-share-link";
import { GENERIC_LOOK, nextStep, OWN_SONGS_LIMIT } from "@/lib/mariachi";
import { formatDate } from "@/lib/time";
import type { Look, PortraitSummary } from "@/types/portrait";
import { OwnProgress } from "./own-progress";
import { SideFigure } from "./side-figure";

/**
 * The looks of both sides of a portrait. The list carries none (it never runs the rules), so each one is asked for
 * on its own: the answer is the one the editor uses too. A side that cannot be read but has songs draws the plain
 * figure rather than saying it has none.
 */
function useSides(portrait: PortraitSummary): { pending: boolean; mine: Look | null; others: Look | null } {
  const detail = useMyPortrait(portrait.slug);
  const fallback = (count: number) => (count > 0 ? GENERIC_LOOK : null);
  return {
    pending: detail.isPending,
    mine: detail.data?.self.look ?? fallback(portrait.selfSongCount),
    others: detail.data?.others.look ?? fallback(portrait.othersSongCount),
  };
}

/**
 * The mariachi in construction, big: both figures on a lilac stage and, next to them, what to do next, how far along
 * it is and the two ways forward. There is only ever one, so it gets the width.
 */
function ActivePortraitCard({ portrait }: { portrait: PortraitSummary }) {
  const { t } = useTranslation();
  const sides = useSides(portrait);
  // A mariachi that was not created yet has no link: nobody can send it songs, so there is nothing to ask for
  const draft = portrait.status === "DRAFT";
  const step = nextStep(portrait.selfSongCount, portrait.othersSongCount, !draft);
  const { share } = useShareLink(portrait.url, {
    nativeTitle: t("mariachi.builder.share.nativeTitle"),
    nativeText: t("mariachi.builder.share.nativeText"),
    whatsappText: t("mariachi.builder.share.whatsappText", { url: portrait.url }),
  });

  const title = t(`mariachi.list.step.${step.key}`);

  return (
    <StatusCard
      stage={
        sides.pending ? (
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-52 rounded-2xl" />
            <Skeleton className="h-52 rounded-2xl" />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:gap-6">
            {(
              [
                { key: "mine", look: sides.mine, count: portrait.selfSongCount },
                { key: "others", look: sides.others, count: portrait.othersSongCount },
              ] as const
            ).map((side) => (
              <figure key={side.key} className="flex flex-col items-center">
                <SideFigure
                  look={side.look}
                  songCount={side.count}
                  animate
                  label={t(`mariachi.list.bothLabel.${side.key}`)}
                  className="max-w-[210px]"
                />
                <figcaption className="mt-3 text-center font-display text-[1rem] leading-tight font-bold text-ink sm:text-[1.25rem]">
                  {t(`mariachi.list.bothLabel.${side.key}`)}
                </figcaption>
              </figure>
            ))}
          </div>
        )
      }
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Badge variant={draft ? "muted" : "rose"} className="whitespace-nowrap">
          {t(draft ? "mariachi.list.statusDraft" : "mariachi.list.statusActive")}
        </Badge>
        <span className="text-[0.9rem] text-ink-soft">{t("mariachi.list.since", { date: formatDate(portrait.createdAt) })}</span>
      </div>
      <h2 className="mt-4 text-[2rem] leading-[1.1] font-extrabold text-ink sm:text-[2.4rem]">{title}</h2>

      <dl className="mt-5 space-y-4">
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="font-bold text-ink">{t("mariachi.list.progress.own")}</dt>
            <dd className="text-ink-soft">
              {draft
                ? t("mariachi.list.progress.ownCount", { count: portrait.selfSongCount, max: OWN_SONGS_LIMIT })
                : t("mariachi.list.progress.ownSealed", { count: portrait.selfSongCount })}
            </dd>
          </div>
          {/* Once created the own songs are sealed: there is nothing left to fill */}
          {draft && <OwnProgress count={portrait.selfSongCount} />}
        </div>
        {!draft && (
          <div className="flex items-baseline justify-between gap-3">
            <dt className="font-bold text-ink">{t("mariachi.list.progress.others")}</dt>
            <dd className="text-ink-soft">
              {portrait.othersSongCount === 0
                ? t("mariachi.list.progress.othersNone")
                : t("mariachi.list.progress.othersCount", { count: portrait.othersSongCount })}
            </dd>
          </div>
        )}
      </dl>

      <div className="mt-6 space-y-3">
        <Button asChild size="lg" className="w-full">
          <Link to="/mariachi/$slug" params={{ slug: portrait.slug }}>
            {t(draft ? "mariachi.list.continueDraft" : "mariachi.list.continue")}
          </Link>
        </Button>
        {!draft && (
          <Button variant="soft" size="lg" className="w-full" onClick={() => void share()}>
            <Share2 />
            {t("mariachi.list.ask")}
          </Button>
        )}
      </div>
      <p className="mt-4 text-[0.9rem] text-ink-soft">{t(draft ? "mariachi.list.laterDraft" : "mariachi.list.later")}</p>
    </StatusCard>
  );
}

/** A finished mariachi, small: the two figures as they were left, when it was, and how many songs. The whole card is the way in. */
function FinishedPortraitCard({ portrait }: { portrait: PortraitSummary }) {
  const { t } = useTranslation();
  const sides = useSides(portrait);

  return (
    <Link
      to="/mariachi/$slug"
      params={{ slug: portrait.slug }}
      className="flex min-h-[8.5rem] items-center gap-3 rounded-[28px] bg-white p-4 shadow-soft outline-none transition hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-rose/40 motion-reduce:transition-none sm:gap-5 sm:p-5"
    >
      <div className="grid w-[5.5rem] shrink-0 grid-cols-2 items-end gap-1 min-[380px]:w-[6.5rem] sm:w-[10rem] sm:gap-2" aria-hidden>
        {sides.pending ? (
          <>
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
          </>
        ) : (
          <>
            <SideFigure look={sides.mine} songCount={portrait.selfSongCount} label="" animate />
            <SideFigure look={sides.others} songCount={portrait.othersSongCount} label="" animate />
          </>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-display text-[1.15rem] leading-tight font-bold text-ink sm:text-[1.4rem]">
          {formatDate(portrait.archivedAt ?? portrait.createdAt)}
        </p>
        <p className="mt-1 text-[0.9rem] text-ink-soft">{t("mariachi.list.mine", { count: portrait.selfSongCount })}</p>
        <p className="text-[0.9rem] text-ink-soft">
          {portrait.othersSongCount === 0
            ? t("mariachi.list.nobody")
            : t("mariachi.list.others", { count: portrait.othersSongCount })}
        </p>
      </div>
      <ChevronRight aria-hidden className="size-5 shrink-0 text-rose" />
    </Link>
  );
}

/** A mariachi of the list: the big one while it is being built, the small one once it is finished */
function PortraitCard({ portrait }: { portrait: PortraitSummary }) {
  return portrait.status === "ARCHIVED" ? <FinishedPortraitCard portrait={portrait} /> : <ActivePortraitCard portrait={portrait} />;
}

export { PortraitCard };
