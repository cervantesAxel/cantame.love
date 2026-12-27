import { useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { StatusCard } from "@/components/layout/status-card";
import { StoryDialog } from "@/components/stories/story-dialog";
import { Badge } from "@/components/ui/badge";
import useInvalidateAt from "@/hooks/use-invalidate-at";
import useNow from "@/hooks/use-now";
import { ownerTitleKey } from "@/lib/owner-state";
import { queryKeys } from "@/lib/query-keys";
import { formatDate, formatTime } from "@/lib/time";
import { formatTimeLeft } from "@/lib/time-left";
import type { Serenade } from "@/types/serenade";
import { BandStage } from "./band-stage";
import { ShareLink } from "./share-link";

/** One line of the two facts under the title: what it is on the left, the date or the time left on the right */
function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
      <dt className="font-bold whitespace-nowrap text-ink">{label}</dt>
      <dd className="ml-auto text-right text-[0.95rem] whitespace-nowrap text-ink-soft">{value}</dd>
    </div>
  );
}

/**
 * The owner's page while the serenade is still sealed: one card, built like the one of "Tus mariachis". The state is
 * the title (what has arrived, or that it is waiting), under it the two facts that matter, and the way to share the
 * link while there is still time to dedicate. Once dedications close, nothing is left to ask for.
 */
function OwnerPanel({ serenade, displayName }: { serenade: Serenade; displayName: string }) {
  const { t } = useTranslation();
  const now = useNow();
  const [storyOpen, setStoryOpen] = useState(false);
  const { status, season } = serenade;
  const phase = status === "PREPARING" ? "preparing" : "receiving";
  const count = serenade.dedicationCount;

  // Flip the page by itself when the serenade changes phase
  useInvalidateAt(status === "RECEIVING" ? season.receivingEndsAt : status === "PREPARING" ? season.opensAt : null, [
    queryKeys.serenade.mine,
  ]);

  const title = t(ownerTitleKey(phase, count), { count, date: formatDate(season.opensAt) });

  return (
    <>
      <section className="flex-1 bg-paper group-data-[past=true]:flex-none">
        <div className="mx-auto max-w-[1304px] px-5 pt-10 pb-12 sm:px-8 lg:pt-12 lg:pb-16">
          <header className="animate-rise">
            <h1 className="text-[2.6rem] leading-[1.05] font-extrabold text-ink sm:text-[3.4rem]">
              <Trans i18nKey="dashboard.owner.heading" components={{ em: <em className="text-rose" /> }} />
            </h1>
            <p className="mt-3 max-w-lg text-ink-soft">{t("dashboard.owner.subtitle")}</p>
          </header>

          <StatusCard className="mt-8" stage={<BandStage count={count} pending={phase === "receiving"} />}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Badge variant="rose" className="whitespace-nowrap">
                {t(`dashboard.owner.badge.${phase}`)}
              </Badge>
              <span className="text-[0.9rem] text-ink-soft">
                {t(`dashboard.owner.until.${phase}`, { date: formatDate(season.receivingEndsAt) })}
              </span>
            </div>
            <h2 className="mt-4 text-[2rem] leading-[1.1] font-extrabold text-ink sm:text-[2.4rem]">{title}</h2>

            {/* The date of the opening lives here while receiving and in the title once it is closed: never in both */}
            {(phase === "receiving" || count > 0) && (
              <dl className="mt-5 space-y-3">
                {phase === "receiving" ? (
                  <>
                    <Fact
                      label={t("dashboard.owner.canDedicate")}
                      value={t("dashboard.owner.more", { left: formatTimeLeft(Date.parse(season.receivingEndsAt) - now, t) })}
                    />
                    <Fact
                      label={t("dashboard.owner.opensAll")}
                      value={t("dashboard.owner.dateAndTime", {
                        date: formatDate(season.opensAt),
                        time: formatTime(season.opensAt),
                      })}
                    />
                  </>
                ) : (
                  <Fact label={t("dashboard.owner.opensIn")} value={formatTimeLeft(Date.parse(season.opensAt) - now, t)} />
                )}
              </dl>
            )}

            {phase === "receiving" && (
              <div className="mt-6">
                <ShareLink url={serenade.url} onStory={() => setStoryOpen(true)} />
              </div>
            )}
            <p className="mt-4 text-[0.9rem] text-ink-soft">{t("dashboard.owner.secret")}</p>
          </StatusCard>
        </div>
      </section>

      <StoryDialog
        open={storyOpen}
        onOpenChange={setStoryOpen}
        ownerName={displayName.trim().split(/\s+/)[0] ?? ""}
        selected={undefined}
        dedications={[]}
        opensAt={season.opensAt}
        url={serenade.url}
        opened={false}
      />
    </>
  );
}

export { OwnerPanel };
