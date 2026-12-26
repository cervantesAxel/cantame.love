import type { ReactNode } from "react";
import { SongArt } from "@/components/song/song-art";
import { cn } from "@/lib/cn";
import type { PortraitSong } from "@/types/portrait";

/** A song of a portrait: its cover, its name and whatever the owner can do with it */
function PortraitSongRow({ item, action, dimmed = false }: { item: PortraitSong; action?: ReactNode; dimmed?: boolean }) {
  const { song } = item;
  return (
    <li className={cn("flex items-center gap-3 rounded-2xl border border-plum/10 bg-white p-3", dimmed && "opacity-60")}>
      <SongArt seed={song.externalId} src={song.thumbnailUrl} className="size-12 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold text-ink">{song.title}</p>
        <p className="truncate text-sm text-ink-soft">{song.artist}</p>
      </div>
      {action}
    </li>
  );
}

export { PortraitSongRow };
