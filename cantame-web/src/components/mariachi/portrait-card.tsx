import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useMyPortrait from "@/hooks/queries/portrait/use-my-portrait";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/time";
import type { PortraitSummary } from "@/types/portrait";
import { MariachiFigure } from "./mariachi-figure";

/**
 * Both figures of a mariachi dancing: as they were frozen when it is finished, as they are going while it is not. The
 * list carries no looks (it never runs the rules), so each portrait is asked for on its own; the answer is the one the
 * builder page uses too. Only one mariachi can be in construction, so that is one request at most. A side with no songs
 * yet is the generic figure, dimmed.
 */
function BothFigures({ slug, empty }: { slug: string; empty: { mine: boolean; others: boolean } }) {
  const { t } = useTranslation();
  const portrait = useMyPortrait(slug);
  if (portrait.isPending) {
    return (
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-36 rounded-2xl" />
      </div>
    );
  }
  const sides = [
    { key: "mine", look: portrait.data?.self.look ?? null },
    { key: "others", look: portrait.data?.others.look ?? null },
  ] as const;
  return (
    <div className="mt-4 grid grid-cols-2 gap-2">
      {sides.map((side) => (
        <figure key={side.key} className="flex flex-col items-center">
          <MariachiFigure
            look={side.look}
            animate
            label={t(`mariachi.list.bothLabel.${side.key}`)}
            className={cn("max-w-[130px]", empty[side.key] && "opacity-70 saturate-[0.6]")}
          />
          <figcaption className="mt-2 text-center text-[0.8rem] leading-tight font-semibold text-ink-soft">
            {t(`mariachi.list.bothLabel.${side.key}`)}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/** A mariachi in the owner's list, with its two figures: how they are going, or how they ended up */
function PortraitCard({ portrait }: { portrait: PortraitSummary }) {
  const { t } = useTranslation();
  const archived = portrait.status === "ARCHIVED";
  return (
    <article className="flex flex-col rounded-[28px] bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <Badge variant={archived ? "muted" : "rose"} className="shrink-0 whitespace-nowrap">
          {t(archived ? "mariachi.list.statusArchived" : "mariachi.list.statusActive")}
        </Badge>
        <span className="text-[0.8rem] text-ink-soft">
          {archived && portrait.archivedAt
            ? t("mariachi.list.archivedOn", { date: formatDate(portrait.archivedAt) })
            : t("mariachi.list.created", { date: formatDate(portrait.createdAt) })}
        </span>
      </div>
      <BothFigures slug={portrait.slug} empty={{ mine: portrait.selfSongCount === 0, others: portrait.othersSongCount === 0 }} />
      <p className="mt-4 text-center text-sm text-ink-soft">
        {t("mariachi.list.mine", { count: portrait.selfSongCount })} · {t("mariachi.list.others", { count: portrait.othersSongCount })}
      </p>
      <Button asChild variant="soft" className="mt-4">
        <Link to="/mariachi/$slug" params={{ slug: portrait.slug }}>
          {t("mariachi.list.open")}
        </Link>
      </Button>
    </article>
  );
}

export { PortraitCard };
