import { X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { SongSearch } from "@/components/song/song-search";
import { Skeleton } from "@/components/ui/skeleton";
import useAddOwnPortraitSong from "@/hooks/mutations/portrait/use-add-own-portrait-song";
import useRemoveOwnPortraitSong from "@/hooks/mutations/portrait/use-remove-own-portrait-song";
import usePortraitSongs from "@/hooks/queries/portrait/use-portrait-songs";
import { flattenPages } from "@/lib/cursor-pages";
import { describeError } from "@/lib/error-message";
import { OWN_SONGS_LIMIT } from "@/lib/mariachi";
import { PortraitSongRow } from "./portrait-song-row";

/** The songs the owner picks for themselves: they dress the first figure. The card around it is the editor's. */
function OwnSongsPanel({ slug, locked }: { slug: string; locked: boolean }) {
  const { t } = useTranslation();
  const songs = usePortraitSongs(slug, "SELF");
  const add = useAddOwnPortraitSong(slug);
  const remove = useRemoveOwnPortraitSong(slug);
  const [busyId, setBusyId] = useState<string | null>(null);

  const items = flattenPages(songs.data?.pages);
  const taken = new Set(items.map((item) => item.song.externalId));
  const full = items.length >= OWN_SONGS_LIMIT;

  function pick(externalId: string) {
    setBusyId(externalId);
    add.mutate(externalId, {
      onSuccess: () => toast.success(t("mariachi.builder.own.addedToast")),
      onError: (error) => toast.error(describeError(error, t)),
      onSettled: () => setBusyId(null),
    });
  }

  const left = OWN_SONGS_LIMIT - items.length;

  return (
    <div className="space-y-3">
      {!locked && (
        <SongSearch
          onSelect={(song) => pick(song.externalId)}
          clearOnSelect
          taken={taken}
          busyId={busyId}
          disabled={full}
          actionLabel={t("mariachi.builder.own.add")}
          takenLabel={t("mariachi.builder.own.added")}
        />
      )}

      {songs.isPending ? (
        <Skeleton className="h-16 rounded-2xl" />
      ) : songs.isError ? (
        <p role="alert" className="rounded-2xl bg-blush px-4 py-3 text-sm text-rose">
          {describeError(songs.error, t)}
        </p>
      ) : (
        items.length > 0 && (
          <ul aria-label={t("mariachi.builder.own.title")} className="space-y-2">
            {items.map((item) => (
              <PortraitSongRow
                key={item.id}
                item={item}
                action={
                  !locked && (
                    <button
                      type="button"
                      onClick={() =>
                        remove.mutate(item.id, {
                          onSuccess: () => toast.success(t("mariachi.builder.own.removedToast")),
                          onError: (error) => toast.error(describeError(error, t)),
                        })
                      }
                      disabled={remove.isPending}
                      aria-label={t("mariachi.builder.own.remove", { title: item.song.title })}
                      className="flex size-11 shrink-0 items-center justify-center rounded-full text-ink-soft outline-none transition-colors hover:bg-white hover:text-rose focus-visible:ring-4 focus-visible:ring-rose/40 disabled:opacity-50"
                    >
                      <X className="size-5" />
                    </button>
                  )
                }
              />
            ))}
          </ul>
        )
      )}

      {!locked && !songs.isPending && !songs.isError && (
        <p className="rounded-2xl border-2 border-dashed border-plum/25 px-4 py-4 text-center font-semibold text-plum">
          {full ? t("mariachi.builder.own.full") : t("mariachi.builder.own.slots", { count: left })}
        </p>
      )}
      {locked && !songs.isPending && !songs.isError && items.length === 0 && (
        <p className="text-sm text-ink-soft">{t("mariachi.builder.own.empty")}</p>
      )}
    </div>
  );
}

export { OwnSongsPanel };
