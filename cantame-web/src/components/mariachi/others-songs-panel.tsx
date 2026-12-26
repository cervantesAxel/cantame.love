import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import useUpdatePortraitSongVisibility from "@/hooks/mutations/portrait/use-update-portrait-song-visibility";
import usePortraitSongs from "@/hooks/queries/portrait/use-portrait-songs";
import { flattenPages } from "@/lib/cursor-pages";
import { describeError } from "@/lib/error-message";
import { PortraitSongRow } from "./portrait-song-row";

/** What others sent: the owner cannot know who, but can stop a song from counting */
function OthersSongsPanel({ slug, locked }: { slug: string; locked: boolean }) {
  const { t } = useTranslation();
  const songs = usePortraitSongs(slug, "OTHERS");
  const update = useUpdatePortraitSongVisibility(slug);
  const items = flattenPages(songs.data?.pages);

  return (
    <section className="space-y-5 rounded-[28px] bg-paper p-5 sm:p-7">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink">{t("mariachi.builder.others.title")}</h2>
        <p className="mt-1 text-[0.92rem] text-ink-soft">{t("mariachi.builder.others.text")}</p>
      </div>

      {songs.isPending ? (
        <Skeleton className="h-16 rounded-2xl" />
      ) : songs.isError ? (
        <p role="alert" className="rounded-2xl bg-blush px-4 py-3 text-sm text-rose">
          {describeError(songs.error, t)}
        </p>
      ) : items.length === 0 ? (
        <p className="text-sm text-ink-soft">{t("mariachi.builder.others.empty")}</p>
      ) : (
        <>
          <ul className="space-y-2">
            {items.map((item) => {
              const counts = item.status === "VISIBLE";
              return (
                <PortraitSongRow
                  key={item.id}
                  item={item}
                  dimmed={!counts}
                  action={
                    <div className="flex shrink-0 items-center gap-2">
                      {!counts && <span className="hidden text-xs font-semibold text-ink-soft sm:inline">{t("mariachi.builder.others.hidden")}</span>}
                      <Switch
                        checked={counts}
                        disabled={locked || update.isPending}
                        aria-label={t(counts ? "mariachi.builder.others.hide" : "mariachi.builder.others.show", { title: item.song.title })}
                        onCheckedChange={(checked) =>
                          update.mutate(
                            { songId: item.id, status: checked ? "VISIBLE" : "HIDDEN" },
                            { onError: (error) => toast.error(describeError(error, t)) },
                          )
                        }
                      />
                    </div>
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
    </section>
  );
}

export { OthersSongsPanel };
