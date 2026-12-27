import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import useUpdateDedicationVisibility from "@/hooks/mutations/use-update-dedication-visibility";
import useMyDedications from "@/hooks/queries/use-my-dedications";
import useNow from "@/hooks/use-now";
import { cn } from "@/lib/cn";
import { flattenPages } from "@/lib/cursor-pages";
import { describeError } from "@/lib/error-message";
import { isSameDay } from "@/lib/time";
import type { Dedication } from "@/types/dedication";
import type { Serenade } from "@/types/serenade";
import { StoryDialog } from "@/components/stories/story-dialog";
import { DiscList } from "./disc-list";
import { Player } from "./player";
import { ShareButton } from "./share-button";

/**
 * The serenade once it is open, in one plum block: the player and the list of discs side by side (stacked on a
 * phone, where the buttons close the block). With a single disc there is no list and the player takes the middle.
 * The grid places the header, the buttons, the player and the list, so each of them exists once in the page.
 */
function OpenedSerenade({ serenade, displayName }: { serenade: Serenade; displayName: string }) {
  const { t } = useTranslation();
  const now = useNow();
  const query = useMyDedications(true);
  const updateVisibility = useUpdateDedicationVisibility();
  const [storyOpen, setStoryOpen] = useState(false);
  const [pick, setPick] = useState<{ id: string; autoPlay: boolean } | null>(null);
  const [playing, setPlaying] = useState(false);
  // The setter is stable, which the player needs from it
  const onPlayingChange = useCallback((value: boolean) => setPlaying(value), []);

  // The owner sees every disc, so the "shown on your page" count has to be exact: load all the pages
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const dedications = flattenPages(query.data?.pages);
  const current = dedications.find((d) => d.id === pick?.id) ?? dedications[0];
  const currentIndex = current ? dedications.indexOf(current) : -1;
  const previous = currentIndex > 0 ? dedications[currentIndex - 1] : undefined;
  const next = currentIndex >= 0 ? dedications[currentIndex + 1] : undefined;
  const shown = dedications.filter((d) => d.status === "VISIBLE").length;
  const firstName = displayName.trim().split(/\s+/)[0] ?? "";
  const hasList = dedications.length > 1;
  // "Today they sing to you" is true only on the day it opens; after that it is something that was sung
  const today = isSameDay(serenade.season.opensAt, now);
  const titleKey = today ? "dashboard.opened.today" : "dashboard.opened.after";

  function setVisibility(dedication: Dedication, visible: boolean) {
    updateVisibility.mutate(
      { id: dedication.id, status: visible ? "VISIBLE" : "HIDDEN" },
      { onError: (error) => toast.error(describeError(error, t)) },
    );
  }

  return (
    <>
      <section className="flex-1 bg-plum text-mist group-data-[past=true]:flex-none">
        <div className="mx-auto max-w-[1304px] px-5 pt-10 pb-28 sm:px-8 md:pt-12 md:pb-16">
          <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <header className="lg:col-start-1 lg:row-start-1">
              <h1 className="text-[2.4rem] leading-tight font-extrabold text-white sm:text-[3.4rem]">
                {t(`${titleKey}.lead`, { name: firstName })}{" "}
                <em className="whitespace-nowrap text-peach">{t(`${titleKey}.accent`)}</em>
              </h1>
              <p className="mt-2 text-[0.95rem]">{t("dashboard.opened.subtitle", { count: serenade.dedicationCount })}</p>
            </header>

            {query.isPending ? (
              <Skeleton aria-busy className="h-80 rounded-[28px] bg-white/10 lg:col-span-2 lg:row-start-2" />
            ) : query.isError ? (
              <div role="alert" className="rounded-[28px] bg-white/10 p-8 text-center lg:col-span-2 lg:row-start-2">
                <p>{describeError(query.error, t)}</p>
                <Button className="mt-4" variant="peach" size="sm" onClick={() => void query.refetch()}>
                  {t("common.retry")}
                </Button>
              </div>
            ) : current ? (
              <>
                <div className={cn("min-w-0 lg:row-start-2", hasList ? "lg:col-start-1" : "lg:col-span-2 lg:mx-auto lg:w-full lg:max-w-3xl")}>
                  <Player
                    key={current.id}
                    dedication={current}
                    autoPlay={pick?.autoPlay === true && pick.id === current.id}
                    visibilityPending={updateVisibility.isPending && updateVisibility.variables?.id === current.id}
                    onVisibilityChange={(visible) => setVisibility(current, visible)}
                    onStory={() => setStoryOpen(true)}
                    onPrev={previous ? () => setPick({ id: previous.id, autoPlay: true }) : undefined}
                    onNext={next ? () => setPick({ id: next.id, autoPlay: true }) : undefined}
                    onPlayingChange={onPlayingChange}
                  />
                </div>
                {hasList && (
                  <section
                    aria-labelledby="my-discs"
                    className="min-w-0 self-start rounded-[28px] bg-vinyl/45 p-4 sm:p-5 lg:col-start-2 lg:row-start-2"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 px-2 pb-3">
                      <h2 id="my-discs" className="text-[1.5rem] font-extrabold text-white">
                        {t("dashboard.opened.discsLead")} <em className="text-peach">{t("dashboard.opened.discsAccent")}</em>
                      </h2>
                      <p className="text-[0.85rem]">{t("dashboard.opened.shownOf", { shown, total: dedications.length })}</p>
                    </div>
                    <DiscList
                      dedications={dedications}
                      selectedId={current.id}
                      playing={playing}
                      pendingId={updateVisibility.isPending ? updateVisibility.variables?.id : undefined}
                      onSelect={(d) => setPick({ id: d.id, autoPlay: true })}
                      onVisibilityChange={setVisibility}
                    />
                    {isFetchingNextPage && (
                      <p className="mt-4 flex justify-center">
                        <Spinner />
                      </p>
                    )}
                  </section>
                )}
              </>
            ) : (
              <p className="py-10 text-center font-display text-2xl italic text-white lg:col-span-2 lg:row-start-2">
                {t("dashboard.opened.empty")}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 sm:max-w-md lg:col-start-2 lg:row-start-1 lg:flex lg:max-w-none lg:items-start lg:justify-end lg:self-start">
              <Button asChild variant="peach">
                <Link to="/serenata/$slug" params={{ slug: serenade.slug }}>
                  {t("dashboard.opened.viewPage")}
                </Link>
              </Button>
              <ShareButton url={serenade.url} />
            </div>
          </div>
        </div>
      </section>

      <StoryDialog
        open={storyOpen}
        onOpenChange={setStoryOpen}
        ownerName={firstName}
        selected={current}
        dedications={dedications}
        opensAt={serenade.season.opensAt}
        url={serenade.url}
        opened
      />
    </>
  );
}

export { OpenedSerenade };
