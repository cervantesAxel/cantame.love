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

/** The songs the owner picks for themselves: they dress the first mariachi */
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

  return (
    <section className="space-y-5 rounded-[28px] bg-paper p-5 sm:p-7">
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-ink">{t("mariachi.builder.own.title")}</h2>
          <span className="text-sm font-semibold text-rose" aria-live="polite">
            {t("mariachi.builder.own.count", { count: items.length, max: OWN_SONGS_LIMIT })}
          </span>
        </div>
        {!locked && <p className="mt-1 text-[0.92rem] text-ink-soft">{t("mariachi.builder.own.text", { max: OWN_SONGS_LIMIT })}</p>}
      </div>

      {songs.isPending ? (
        <Skeleton className="h-16 rounded-2xl" />
      ) : songs.isError ? (
        <p role="alert" className="rounded-2xl bg-blush px-4 py-3 text-sm text-rose">
          {describeError(songs.error, t)}
        </p>
      ) : items.length === 0 ? (
        <p className="text-sm text-ink-soft">{t("mariachi.builder.own.empty")}</p>
      ) : (
        <ul className="space-y-2">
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
                    className="flex size-11 shrink-0 items-center justify-center rounded-full text-ink-soft outline-none transition-colors hover:bg-blush hover:text-rose focus-visible:ring-4 focus-visible:ring-rose/40 disabled:opacity-50"
                  >
                    <X className="size-5" />
                  </button>
                )
              }
            />
          ))}
        </ul>
      )}

      {!locked && (
        <div className="space-y-3 border-t border-plum/10 pt-5">
          {full && <p className="rounded-2xl bg-blush px-4 py-3 text-sm text-rose">{t("mariachi.builder.own.full")}</p>}
          <SongSearch
            onSelect={(song) => pick(song.externalId)}
            clearOnSelect
            taken={taken}
            busyId={busyId}
            disabled={full}
            actionLabel={t("mariachi.builder.own.add")}
            takenLabel={t("mariachi.builder.own.added")}
          />
        </div>
      )}
    </section>
  );
}

export { OwnSongsPanel };
