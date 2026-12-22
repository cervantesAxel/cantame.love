import { PartyPopper } from "lucide-react";
import { useTranslation } from "react-i18next";
import useInvalidateAt from "@/hooks/use-invalidate-at";
import { queryKeys } from "@/lib/query-keys";
import { serenadeTitle } from "@/lib/serenade-title";
import { formatDateTime } from "@/lib/time";
import type { Serenade } from "@/types/serenade";
import { Countdown } from "./countdown";
import { ShareLink } from "./share-link";
import { StatusBadge } from "./status-badge";

/** The owner's view of their serenade: the link to share and where it is in its life */
function OwnerPanel({ serenade, displayName }: { serenade: Serenade; displayName: string }) {
  const { t } = useTranslation();
  const { status, season } = serenade;

  // Flip the page by itself when the serenade changes phase
  useInvalidateAt(status === "RECEIVING" ? season.receivingEndsAt : status === "PREPARING" ? season.opensAt : null, [
    queryKeys.serenade.mine,
  ]);

  return (
    <section className="rounded-[2rem] bg-white p-7 shadow-card sm:p-9">
      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge status={status} />
        <p className="text-sm text-ink-500">{t("dashboard.opensOn", { date: formatDateTime(season.opensAt) })}</p>
      </div>

      <h2 className="mt-4 font-display text-3xl font-bold text-ink-900 sm:text-4xl">
        {serenadeTitle(serenade.title, displayName, t)}
      </h2>

      {status === "RECEIVING" && (
        <>
          <p className="mt-2 max-w-xl text-ink-500">{t("dashboard.receiving.text")}</p>
          <div className="mt-6">
            <ShareLink url={serenade.url} />
          </div>
          <div className="mt-6">
            <Countdown target={season.receivingEndsAt} label={t("dashboard.receiving.countdown")} />
          </div>
        </>
      )}

      {status === "PREPARING" && (
        <>
          <p className="mt-2 max-w-xl text-ink-500">{t("dashboard.preparing.text")}</p>
          <div className="mt-6">
            <Countdown target={season.opensAt} label={t("dashboard.preparing.countdown")} />
          </div>
        </>
      )}

      {status === "CLOSED" && (
        <p className="mt-2 flex items-center gap-2 text-ink-500">
          <PartyPopper aria-hidden className="size-5 text-rose-500" />
          {t("dashboard.closed.text")}
        </p>
      )}
    </section>
  );
}

export { OwnerPanel };
