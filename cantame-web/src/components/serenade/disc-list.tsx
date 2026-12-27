import { Eye, EyeOff } from "lucide-react";
import { useTranslation } from "react-i18next";
import { CoverArt } from "@/components/vinyl/cover-art";
import { cn } from "@/lib/cn";
import { senderLabel } from "@/lib/dedication";
import type { Dedication } from "@/types/dedication";

/**
 * "Tus discos": every dedication as a row with two separate actions. Tapping the song loads it in the player;
 * the "Visible" / "Solo tú" button decides whether it shows on the public page. They are sibling buttons, not
 * nested, so each one can be reached and pressed on its own.
 */
function DiscList({
  dedications,
  selectedId,
  playing,
  pendingId,
  onSelect,
  onVisibilityChange,
}: {
  dedications: Dedication[];
  selectedId: string | undefined;
  /** Whether the selected disc is sounding right now */
  playing: boolean;
  /** The disc whose visibility is being saved */
  pendingId: string | undefined;
  onSelect: (dedication: Dedication) => void;
  onVisibilityChange: (dedication: Dedication, visible: boolean) => void;
}) {
  const { t } = useTranslation();

  return (
    <ul className="space-y-1">
      {dedications.map((dedication) => {
        const selected = dedication.id === selectedId;
        const visible = dedication.status === "VISIBLE";
        return (
          <li key={dedication.id} className={cn("flex items-center gap-1 rounded-2xl pr-1", selected && "bg-white/10")}>
            <button
              type="button"
              aria-pressed={selected}
              aria-label={t("player.pick", { title: dedication.song.title })}
              onClick={() => onSelect(dedication)}
              className="flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-2xl px-2 py-1.5 text-left outline-none transition hover:bg-white/5 focus-visible:ring-4 focus-visible:ring-rose/40"
            >
              <CoverArt
                seed={dedication.song.externalId}
                src={dedication.song.thumbnailUrl ?? undefined}
                resolution={200}
                className="size-11 shrink-0 rounded-lg"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[0.95rem] font-bold text-white">{dedication.song.title}</span>
                <span className="block truncate text-[0.8rem] text-mist">
                  {senderLabel(dedication, t)}
                  {selected && playing && <span className="font-semibold text-peach"> · {t("player.playing")}</span>}
                </span>
              </span>
            </button>
            <button
              type="button"
              aria-pressed={visible}
              aria-label={t("dedication.visibleToggle", { title: dedication.song.title })}
              disabled={pendingId === dedication.id}
              onClick={() => onVisibilityChange(dedication, !visible)}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-[0.8rem] font-semibold outline-none transition hover:bg-white/10 focus-visible:ring-4 focus-visible:ring-rose/40 disabled:opacity-60",
                visible ? "text-peach" : "text-mist",
              )}
            >
              {visible ? <Eye aria-hidden className="size-4" /> : <EyeOff aria-hidden className="size-4" />}
              {visible ? t("dedication.visible") : t("player.onlyYou")}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export { DiscList };
