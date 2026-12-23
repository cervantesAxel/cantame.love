import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { serenadeTitle } from "@/lib/serenade-title";
import { formatDate } from "@/lib/time";
import type { Serenade } from "@/types/serenade";

/** The plum band under the shelf: the data of the selected serenade */
function HistoryDetail({ serenade, displayName, isCurrent }: { serenade: Serenade; displayName: string; isCurrent: boolean }) {
  const { t } = useTranslation();
  const opened = serenade.status === "CLOSED";
  const count = Number.isFinite(serenade.dedicationCount) ? serenade.dedicationCount : 0;

  return (
    <>
    <section aria-live="polite" className="flex-1 bg-plum text-mist">
      <div className="mx-auto flex max-w-[1304px] flex-wrap items-center justify-between gap-x-8 gap-y-5 px-5 py-10 sm:px-8">
        <div>
          <p className="text-[0.85rem] font-medium text-peach">{t(`serenade.status.${serenade.status}`)}</p>
          <h2 className="mt-1 text-[2rem] leading-tight font-extrabold text-white md:text-[1.9rem]">
            {serenadeTitle(serenade.title, displayName, t)}
          </h2>
          <p className="mt-2 text-[0.95rem]">
            <strong className="font-bold text-white">{t(opened ? "history.opened" : "history.sealed", { count })}.</strong>{" "}
            {t(opened ? "history.datesOpened" : "history.dates", {
              created: formatDate(serenade.createdAt),
              opens: formatDate(serenade.season.opensAt),
            })}
          </p>
        </div>

        <Button asChild variant="peach" className="w-full sm:w-auto">
          {isCurrent ? (
            <Link to="/dashboard">{t("history.view")}</Link>
          ) : (
            <Link to="/serenata/$slug" params={{ slug: serenade.slug }}>
              {t("history.viewPast")}
            </Link>
          )}
        </Button>
      </div>
    </section>
    </>
  );
}

export { HistoryDetail };
