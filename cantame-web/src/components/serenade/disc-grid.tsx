import { useTranslation } from "react-i18next";
import { CoverArt } from "@/components/vinyl/cover-art";
import { cn } from "@/lib/cn";
import { senderLabel } from "@/lib/dedication";
import type { Dedication } from "@/types/dedication";

/**
 * The owner's records: choosing one loads it in the player. Rows on a phone (cover, title and sender, and
 * whether it is on the page); a grid of covers from 768px.
 */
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
    <ul className="flex flex-col gap-1 md:grid md:grid-cols-4 md:gap-x-4 md:gap-y-6 lg:grid-cols-7">
      {dedications.map((dedication) => {
        const selected = dedication.id === selectedId;
        const visible = dedication.status === "VISIBLE";
        const status = visible ? t("player.onPage") : t("player.private");
        return (
          <li key={dedication.id}>
            <button
              type="button"
              aria-pressed={selected}
              aria-label={t("player.pick", { title: dedication.song.title })}
              onClick={() => onSelect(dedication)}
              className={cn(
                "group flex min-h-14 w-full items-center gap-3 rounded-2xl px-2 py-1.5 text-left outline-none focus-visible:ring-4 focus-visible:ring-rose/40 md:block md:min-h-0 md:p-0",
                selected && "bg-blush md:bg-transparent",
              )}
            >
              <CoverArt
                seed={dedication.song.externalId}
                src={dedication.song.thumbnailUrl ?? undefined}
                resolution={400}
                className={cn(
                  "size-11 rounded-lg transition motion-reduce:transition-none md:h-auto md:w-full md:rounded-[14px] md:group-hover:-translate-y-0.5",
                  selected && "md:ring-[3px] md:ring-rose md:ring-offset-2 md:ring-offset-paper",
                )}
              />
              <span className="min-w-0 flex-1 md:block">
                <span className="block truncate text-[0.95rem] font-bold text-ink md:mt-3 md:text-[0.92rem]">{dedication.song.title}</span>
                <span className="block truncate text-[0.8rem] text-ink-soft md:text-[0.78rem]">{senderLabel(dedication, t)}</span>
                <span className={cn("hidden text-[0.78rem] font-semibold md:block", visible ? "text-rose" : "text-ink-soft")}>{status}</span>
              </span>
              <span className={cn("shrink-0 text-[0.78rem] font-semibold md:hidden", visible ? "text-rose" : "text-ink-soft")}>{status}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export { DiscGrid };
