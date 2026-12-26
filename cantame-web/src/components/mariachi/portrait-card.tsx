import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/time";
import type { PortraitSummary } from "@/types/portrait";
import { MariachiFigure } from "./mariachi-figure";

/** A mariachi in the owner's list. The list carries no looks (it never runs the rules), so it shows the generic one. */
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
      <div className="mx-auto mt-4 w-full max-w-[150px]">
        <MariachiFigure look={null} />
      </div>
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
