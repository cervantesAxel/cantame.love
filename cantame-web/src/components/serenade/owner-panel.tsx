import { useState } from "react";
import { useTranslation } from "react-i18next";
import { AROUND_COUNTDOWN, FloatingHearts } from "@/components/layout/floating-hearts";
import { StoryDialog } from "@/components/stories/story-dialog";
import { SealedBox } from "@/components/vinyl/sealed-box";
import useInvalidateAt from "@/hooks/use-invalidate-at";
import useNow from "@/hooks/use-now";
import { queryKeys } from "@/lib/query-keys";
import { serenadeHeading } from "@/lib/serenade-title";
import { formatCountdown, formatDate, formatTime } from "@/lib/time";
import type { Serenade } from "@/types/serenade";
import { ShareLink } from "./share-link";
import { Timeline } from "./timeline";

/** The owner's view while the serenade is still sealed: the link, the box and how long is left */
function OwnerPanel({ serenade, displayName }: { serenade: Serenade; displayName: string }) {
  const { t } = useTranslation();
  const now = useNow();
  const [storyOpen, setStoryOpen] = useState(false);
  const { status, season } = serenade;
  const phase = status === "PREPARING" ? "preparing" : "receiving";

  // Flip the page by itself when the serenade changes phase
  useInvalidateAt(status === "RECEIVING" ? season.receivingEndsAt : status === "PREPARING" ? season.opensAt : null, [
    queryKeys.serenade.mine,
  ]);

  const heading = serenadeHeading(serenade.title, displayName, t);
  const target = phase === "receiving" ? season.receivingEndsAt : season.opensAt;
  const left = formatCountdown(Date.parse(target) - now);

  return (
    <>
      <section className="bg-paper">
        <div className="mx-auto grid max-w-[1304px] items-center gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:py-14">
          <div className="animate-rise">
            <p className="text-[0.85rem] text-ink-soft">
              <strong className="font-bold text-rose">{t(`dashboard.hero.status.${status === "CLOSED" ? "RECEIVING" : status}`)}</strong>{" "}
              {t("dashboard.hero.opensAt", { date: formatDate(season.opensAt), time: formatTime(season.opensAt) })}
            </p>
            <h1 className="mt-3 text-[2.6rem] leading-[1.05] font-extrabold text-ink sm:text-[3.4rem]">
              {heading.lead} {heading.accent && <em className="whitespace-nowrap text-rose">{heading.accent}</em>}
            </h1>
            <p className="mt-4 max-w-lg text-ink-soft">
              {phase === "receiving" ? t("dashboard.hero.receivingText") : t("dashboard.hero.preparingText", { left })}
            </p>
            {phase === "receiving" && (
              <div className="mt-7 max-w-xl">
                <ShareLink url={serenade.url} onStory={() => setStoryOpen(true)} />
              </div>
            )}
          </div>

          <SealedBox count={serenade.dedicationCount} opensOn={formatDate(season.opensAt)} />
        </div>
      </section>

      <section className="flex-1 overflow-x-clip bg-plum text-mist group-data-[past=true]:flex-none">
        <div className="mx-auto max-w-[1304px] px-5 py-10 sm:px-8">
          <div className="relative w-fit">
            <FloatingHearts spots={AROUND_COUNTDOWN} />
            <p className="relative z-10 flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-4">
              <span className="text-[0.95rem]">{t(phase === "receiving" ? "dashboard.hero.closesIn" : "dashboard.hero.opensIn")}</span>
              <span className="font-display text-[3.9rem] leading-none font-extrabold text-white tabular-nums max-[360px]:text-[3.2rem] sm:text-5xl">
                {left}
              </span>
            </p>
          </div>
          <div className="mt-7">
            <Timeline season={season} phase={phase} />
          </div>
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
