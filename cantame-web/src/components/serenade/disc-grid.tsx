import { useTranslation } from "react-i18next";
import { CoverArt } from "@/components/vinyl/cover-art";
import { cn } from "@/lib/cn";
import { senderLabel } from "@/lib/dedication";
import type { Dedication } from "@/types/dedication";

/** The owner's records: choosing one loads it in the player */
function DiscGrid({
  dedications,
  selectedId,
  onSelect,
}: {
  dedications: Dedication[];
  selectedId: string | undefined;
  onSelect: (dedication: Dedication) => void;
}) {
  const { t } = useTranslation();
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 lg:grid-cols-7">
      {dedications.map((dedication) => {
        const selected = dedication.id === selectedId;
        const visible = dedication.status === "VISIBLE";
        return (
          <li key={dedication.id}>
            <button
              type="button"
              aria-pressed={selected}
              aria-label={t("player.pick", { title: dedication.song.title })}
              onClick={() => onSelect(dedication)}
              className="group block w-full rounded-2xl text-left outline-none focus-visible:ring-4 focus-visible:ring-rose/40"
            >
              <CoverArt
                seed={dedication.song.externalId}
                src={dedication.song.thumbnailUrl ?? undefined}
                resolution={400}
                className={cn(
                  "w-full transition motion-reduce:transition-none group-hover:-translate-y-0.5",
                  selected && "ring-[3px] ring-rose ring-offset-2 ring-offset-paper",
                )}
              />
              <p className="mt-3 truncate text-[0.92rem] font-bold text-ink">{dedication.song.title}</p>
              <p className="truncate text-[0.78rem] text-ink-soft">{senderLabel(dedication, t)}</p>
              <p className={cn("text-[0.78rem] font-semibold", visible ? "text-rose" : "text-ink-soft")}>
                {visible ? t("player.onPage") : t("player.private")}
              </p>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export { DiscGrid };
