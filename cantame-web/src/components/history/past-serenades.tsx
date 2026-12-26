import { useNavigate } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import useCurrentSeason from "@/hooks/queries/use-current-season";
import useMe from "@/hooks/queries/use-me";
import useSerenadeHistory from "@/hooks/queries/use-serenade-history";
import type { Serenade } from "@/types/serenade";
import { HistoryDetail } from "./history-detail";
import { serenadeYear, Shelf } from "./shelf";

/**
 * The page of the serenade with the shelf of the earlier seasons under it. The shelf only exists once there is
 * something earlier to show: the first year the page is just the serenade. The last band of the page above (it
 * stretches to fill the window) stops stretching while the shelf is there, which has its own band to fill it.
 */
function WithPastSerenades({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const history = useSerenadeHistory(page);
  const { data: season } = useCurrentSeason();
  const { data: user } = useMe();

  const items = history.data?.items ?? [];
  const isCurrent = (serenade: Serenade) => Boolean(season) && serenade.season.seasonId === season?.seasonId;
  const past = items.filter((serenade) => !isCurrent(serenade));
  const hasPast = past.length > 0;

  // The newest of the earlier ones is open until the person picks another
  const newest = past.reduce<Serenade | null>((best, s) => (!best || serenadeYear(s) > serenadeYear(best) ? s : best), null);
  const selected = past.find((s) => s.id === pickedId) ?? newest;
  const pagination = history.data?.pagination;

  /** The first click on a disc shows its data below; clicking the one that is shown opens it. The current one is the page itself. */
  function choose(id: string) {
    const clicked = items.find((s) => s.id === id);
    if (!clicked) return;
    if (isCurrent(clicked)) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (selected && selected.id === id) {
      void navigate({ to: "/serenata/$slug", params: { slug: clicked.slug } });
    } else {
      setPickedId(id);
    }
  }

  return (
    <div className="group flex flex-1 flex-col" data-past={hasPast}>
      {children}

      {hasPast && selected && (
        <>
          <section aria-labelledby="past-serenades" className="border-t border-plum/10 bg-paper">
            <div className="mx-auto max-w-[1304px] px-5 pt-12 pb-14 sm:px-8">
              <h2 id="past-serenades" className="text-[2.2rem] leading-tight font-extrabold text-ink sm:text-[2.8rem]">
                {t("history.titleLead")} <em className="text-rose">{t("history.titleAccent")}</em>
              </h2>
              <p className="mt-3 max-w-xl text-ink-soft">{t("history.text")}</p>

              <div className="mt-10">
                <Shelf serenades={items} selectedId={selected.id} onSelect={choose} />
              </div>

              {pagination && pagination.totalPages > 1 && (
                <nav aria-label={t("history.pagination")} className="mt-10 flex items-center justify-between">
                  <Button variant="outline" size="sm" disabled={!pagination.hasPreviousPage} onClick={() => setPage(page - 1)}>
                    <ChevronLeft />
                    {t("history.previous")}
                  </Button>
                  <p className="text-sm text-ink-soft">{t("history.page", { page, total: pagination.totalPages })}</p>
                  <Button variant="outline" size="sm" disabled={!pagination.hasNextPage} onClick={() => setPage(page + 1)}>
                    {t("history.next")}
                    <ChevronRight />
                  </Button>
                </nav>
              )}
            </div>
          </section>

          <HistoryDetail serenade={selected} displayName={user?.displayName ?? ""} />
        </>
      )}
    </div>
  );
}

export { WithPastSerenades };
