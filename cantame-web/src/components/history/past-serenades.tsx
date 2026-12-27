import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { SunsetCover } from "@/components/vinyl/sunset-cover";
import { Button } from "@/components/ui/button";
import useCurrentSeason from "@/hooks/queries/use-current-season";
import useSerenadeHistory from "@/hooks/queries/use-serenade-history";
import useNow from "@/hooks/use-now";
import { seasonPhase } from "@/lib/season";
import { formatFullDate } from "@/lib/time";
import type { Serenade } from "@/types/serenade";

/**
 * The page of the serenade with the earlier seasons under it, one card each. The list only exists once there is
 * something earlier to show: the first year the page is just the serenade. The last band of the page above (it
 * stretches to fill the window) stops stretching while the list is there, which has its own band to fill it.
 */
function WithPastSerenades({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const now = useNow();
  const [page, setPage] = useState(1);
  const history = useSerenadeHistory(page);
  const { data: season } = useCurrentSeason();

  const items = history.data?.items ?? [];
  // The API lists this season's serenade too; it is the page itself, not something earlier
  const past = items
    .filter((serenade) => !season || serenade.season.seasonId !== season.seasonId)
    .sort((a, b) => Date.parse(b.season.opensAt) - Date.parse(a.season.opensAt));
  const hasPast = past.length > 0;
  // A season that has not opened yet and that the person has no serenade in. While it receives, the page above already invites to make it.
  const upcoming =
    season &&
    Date.parse(season.opensAt) > now &&
    seasonPhase(season, now) !== "receiving" &&
    !items.some((serenade) => serenade.season.seasonId === season.seasonId)
      ? season
      : null;
  const pagination = history.data?.pagination;

  return (
    <div className="group flex flex-1 flex-col" data-past={hasPast}>
      {children}
      {hasPast && (
        <section aria-labelledby="past-serenades" className="flex-1 border-t border-plum/10 bg-paper">
          <div className="mx-auto max-w-[1304px] px-5 pt-12 pb-32 sm:px-8 md:pb-16">
            <h2 id="past-serenades" className="text-[2.2rem] leading-tight font-extrabold text-ink sm:text-[2.8rem]">
              {t("history.titleLead")} <em className="text-rose">{t("history.titleAccent")}</em>
            </h2>
            <p className="mt-2 max-w-xl text-ink-soft">{t("history.text")}</p>

            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {past.map((serenade) => (
                <li key={serenade.id}>
                  <PastCard serenade={serenade} />
                </li>
              ))}
              {upcoming && (
                <li className="flex min-h-[6.5rem] items-center gap-4 rounded-[22px] border-2 border-dashed border-plum/30 p-3 pr-5">
                  <span
                    aria-hidden
                    className="flex size-20 shrink-0 items-center justify-center rounded-[14px] bg-plum/5 font-display text-xl font-bold text-plum/60"
                  >
                    {new Date(upcoming.opensAt).getFullYear()}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-ink">{formatFullDate(upcoming.opensAt)}</span>
                    <span className="block text-[0.9rem] text-ink-soft">{t("history.next")}</span>
                  </span>
                </li>
              )}
            </ul>

            {pagination && pagination.totalPages > 1 && (
              <nav aria-label={t("history.pagination")} className="mt-10 flex items-center justify-between">
                <Button variant="outline" size="sm" disabled={!pagination.hasPreviousPage} onClick={() => setPage(page - 1)}>
                  <ChevronLeft />
                  {t("history.previous")}
                </Button>
                <p className="text-sm text-ink-soft">{t("history.page", { page, total: pagination.totalPages })}</p>
                <Button variant="outline" size="sm" disabled={!pagination.hasNextPage} onClick={() => setPage(page + 1)}>
                  {t("history.nextPage")}
                  <ChevronRight />
                </Button>
              </nav>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

/** One earlier serenade: the whole card is the link, so one click opens it */
function PastCard({ serenade }: { serenade: Serenade }) {
  const { t } = useTranslation();
  const date = formatFullDate(serenade.season.opensAt);
  const count = Number.isFinite(serenade.dedicationCount) ? serenade.dedicationCount : 0;

  return (
    <Link
      to="/serenata/$slug"
      params={{ slug: serenade.slug }}
      className="flex min-h-[6.5rem] items-center gap-4 rounded-[22px] bg-white p-3 pr-4 shadow-card outline-none transition hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-rose/40 motion-reduce:transition-none"
    >
      <SunsetCover year={new Date(serenade.season.opensAt).getFullYear()} className="size-20 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block font-bold text-ink">{date}</span>
        <span className="block text-[0.9rem] text-ink-soft">{t("history.songs", { count })}</span>
      </span>
      <ChevronRight aria-hidden className="size-5 shrink-0 text-rose" />
    </Link>
  );
}

export { WithPastSerenades };
