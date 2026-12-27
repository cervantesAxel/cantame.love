import { Eye, EyeOff } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useUpdatePortraitSongVisibility from "@/hooks/mutations/portrait/use-update-portrait-song-visibility";
import usePortraitSongs from "@/hooks/queries/portrait/use-portrait-songs";
import { flattenPages } from "@/lib/cursor-pages";
import { describeError } from "@/lib/error-message";
import { PortraitSongRow } from "./portrait-song-row";

/** What others sent: the owner cannot know who, but can stop a song from counting. The card around it is the editor's. */
function OthersSongsPanel({ slug, locked }: { slug: string; locked: boolean }) {
  const { t } = useTranslation();
  const songs = usePortraitSongs(slug, "OTHERS");
  const update = useUpdatePortraitSongVisibility(slug);
  const items = flattenPages(songs.data?.pages);

  return (
    <div className="space-y-3">
      {songs.isPending ? (
        <Skeleton className="h-16 rounded-2xl" />
      ) : songs.isError ? (
        <p role="alert" className="rounded-2xl bg-white/70 px-4 py-3 text-sm text-rose">
          {describeError(songs.error, t)}
        </p>
      ) : items.length === 0 ? (
        <p className="text-sm text-ink-soft">{t(locked ? "mariachi.builder.others.emptyDone" : "mariachi.builder.others.empty")}</p>
      ) : (
        <>
          <ul aria-label={t("mariachi.builder.others.title")} className="space-y-2">
            {items.map((item) => {
              const counts = item.status === "VISIBLE";
              return (
                <PortraitSongRow
                  key={item.id}
                  item={item}
                  dimmed={!counts}
                  action={
                    // A finished mariachi no longer counts songs: there is nothing left to hide
                    !locked && (
                      <button
                        type="button"
                        disabled={update.isPending}
                        aria-label={t(counts ? "mariachi.builder.others.hide" : "mariachi.builder.others.show", { title: item.song.title })}
                        onClick={() =>
                          update.mutate(
                            { songId: item.id, status: counts ? "HIDDEN" : "VISIBLE" },
                            { onError: (error) => toast.error(describeError(error, t)) },
                          )
                        }
                        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-[0.85rem] font-semibold text-rose outline-none transition-colors hover:bg-white focus-visible:ring-4 focus-visible:ring-rose/40 disabled:opacity-60"
                      >
                        {counts ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
                        {t(counts ? "mariachi.builder.others.hideShort" : "mariachi.builder.others.showShort")}
                      </button>
                    )
                  }
                />
              );
            })}
          </ul>
          {songs.hasNextPage && (
            <Button variant="outline" size="sm" onClick={() => void songs.fetchNextPage()} disabled={songs.isFetchingNextPage}>
              {t("common.loadMore")}
            </Button>
          )}
        </>
      )}
    </div>
  );
}

export { OthersSongsPanel };
