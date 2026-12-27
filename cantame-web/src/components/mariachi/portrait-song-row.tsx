import type { ReactNode } from "react";
import { SongArt } from "@/components/song/song-art";
import { cn } from "@/lib/cn";
import type { PortraitSong } from "@/types/portrait";

/**
 * A song of a portrait: its cover, its name and whatever the owner can do with it. A dimmed one (a song that no longer
 * counts) fades its cover and name but not its button, which is how it is brought back. When the row is too narrow for
 * the name and a button with words ("Volver a contar"), the button drops to its own line instead of squeezing the name out.
 */
function PortraitSongRow({ item, action, dimmed = false }: { item: PortraitSong; action?: ReactNode; dimmed?: boolean }) {
  const { song } = item;
  return (
    <li className="flex flex-wrap items-center gap-x-3 rounded-2xl bg-blush/70 p-2 pr-1">
      <div className={cn("flex min-w-[9rem] flex-1 items-center gap-3", dimmed && "opacity-55")}>
        <SongArt seed={song.externalId} src={song.thumbnailUrl} className="size-12 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold text-ink">{song.title}</p>
          <p className="truncate text-sm text-ink-soft">{song.artist}</p>
        </div>
      </div>
      {action && <div className="ml-auto">{action}</div>}
    </li>
  );
}

export { PortraitSongRow };
