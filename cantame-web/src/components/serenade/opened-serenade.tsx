import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import useUpdateDedicationVisibility from "@/hooks/mutations/use-update-dedication-visibility";
import useMyDedications from "@/hooks/queries/use-my-dedications";
import { flattenPages } from "@/lib/cursor-pages";
import { describeError } from "@/lib/error-message";
import type { Serenade } from "@/types/serenade";
import { StoryDialog } from "@/components/stories/story-dialog";
import { DiscGrid } from "./disc-grid";
import { Player } from "./player";

/** The serenade once it is open: the player with everything that was dedicated, and the discs to pick from */
function OpenedSerenade({ serenade, displayName }: { serenade: Serenade; displayName: string }) {
  const { t } = useTranslation();
  const query = useMyDedications(true);
  const updateVisibility = useUpdateDedicationVisibility();
  const [storyOpen, setStoryOpen] = useState(false);
  const [pick, setPick] = useState<{ id: string; autoPlay: boolean } | null>(null);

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

  return (
    <>
      <section className="bg-plum text-mist">
        <div className="mx-auto max-w-[1304px] px-5 pt-10 pb-14 sm:px-8 md:pt-12 md:pb-16">
          <h1 className="text-[2.4rem] leading-tight font-extrabold text-white sm:text-[3.4rem]">
            {t("dashboard.opened.titleLead", { name: firstName })} <em className="whitespace-nowrap text-peach">{t("dashboard.opened.titleAccent")}</em>
          </h1>
          <p className="mt-2 text-[0.95rem]">{t("dashboard.opened.subtitle", { count: serenade.dedicationCount })}</p>

          <div className="mt-10">
            {query.isPending ? (
              <Skeleton aria-busy className="h-80 rounded-[28px] bg-white/10" />
            ) : query.isError ? (
              <div role="alert" className="rounded-[28px] bg-white/10 p-8 text-center">
                <p>{describeError(query.error, t)}</p>
                <Button className="mt-4" variant="peach" size="sm" onClick={() => void query.refetch()}>
                  {t("common.retry")}
                </Button>
              </div>
            ) : current ? (
              <Player
                key={current.id}
                dedication={current}
                autoPlay={pick?.autoPlay === true && pick.id === current.id}
                visibilityPending={updateVisibility.isPending && updateVisibility.variables?.id === current.id}
                onVisibilityChange={(visible) =>
                  updateVisibility.mutate(
                    { id: current.id, status: visible ? "VISIBLE" : "HIDDEN" },
                    { onError: (error) => toast.error(describeError(error, t)) },
                  )
                }
                onStory={() => setStoryOpen(true)}
                onPrev={previous ? () => setPick({ id: previous.id, autoPlay: true }) : undefined}
                onNext={next ? () => setPick({ id: next.id, autoPlay: true }) : undefined}
              />
            ) : (
              <p className="py-10 text-center font-display text-2xl italic text-white">{t("dashboard.opened.empty")}</p>
            )}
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

      {dedications.length > 0 && (
        <section aria-labelledby="my-discs" className="flex-1 bg-paper group-data-[past=true]:flex-none">
          {/* The extra room at the bottom of a phone is for the small player that floats over the page */}
          <div className="mx-auto max-w-[1304px] px-5 pt-12 pb-32 sm:px-8 md:py-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="my-discs" className="text-[2rem] leading-tight font-extrabold text-ink sm:text-[2.6rem]">
                  {t("dashboard.opened.discsLead")} <em className="text-rose">{t("dashboard.opened.discsAccent")}</em>
                </h2>
                <p className="mt-1 text-[0.9rem] text-ink-soft">
                  {shown > 0 ? t("dashboard.opened.shown", { count: shown }) : t("dashboard.opened.shownNone")}
                </p>
              </div>
              <Button asChild className="max-md:hidden">
                <Link to="/serenata/$slug" params={{ slug: serenade.slug }}>
                  {t("dashboard.opened.viewPage")}
                </Link>
              </Button>
            </div>

            <div className="mt-8">
              <DiscGrid
                dedications={dedications}
                selectedId={current?.id}
                onSelect={(d) => setPick({ id: d.id, autoPlay: true })}
              />
              {isFetchingNextPage && (
                <p className="mt-6 flex justify-center">
                  <Spinner />
                </p>
              )}
            </div>
            <Button asChild className="mt-8 w-full md:hidden">
              <Link to="/serenata/$slug" params={{ slug: serenade.slug }}>
                {t("dashboard.opened.viewPage")}
              </Link>
            </Button>
          </div>
        </section>
      )}
    </>
  );
}

export { OpenedSerenade };
