import { useTranslation } from "react-i18next";
import { cn } from "@/lib/cn";
import { SunsetCover } from "@/components/vinyl/sunset-cover";
import { Vinyl } from "@/components/vinyl/vinyl";
import type { Serenade } from "@/types/serenade";

/** The year a serenade belongs to: the one it opens in */
export function serenadeYear(serenade: Serenade): number {
  return new Date(serenade.season.opensAt).getFullYear();
}

/** How many dotted slots wait on the shelf for the next years */
const FUTURE_SLOTS = 3;
const SLOT_SIZES = ["h-56 w-44", "h-48 w-36", "h-40 w-28"] as const;

/** One sleeve per season, oldest to newest, and dotted spaces for the years to come */
function Shelf({
  serenades,
  selectedId,
  onSelect,
}: {
  serenades: Serenade[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const { t } = useTranslation();
  const ordered = [...serenades].sort((a, b) => serenadeYear(a) - serenadeYear(b));
  const lastYear = ordered.length > 0 ? serenadeYear(ordered[ordered.length - 1]!) : new Date().getFullYear();

  return (
    <div className="flex flex-wrap items-end gap-x-10 gap-y-10">
      {ordered.map((serenade) => {
        const selected = serenade.id === selectedId;
        const year = serenadeYear(serenade);
        return (
          <button
            key={serenade.id}
            type="button"
            aria-pressed={selected}
            aria-label={t("history.openYear", { year })}
            onClick={() => onSelect(serenade.id)}
            className={cn(
              "group relative flex w-[min(100%,26rem)] cursor-pointer items-end rounded-2xl p-2 outline-none transition focus-visible:ring-4 focus-visible:ring-rose/40",
              serenades.length > 1 && (selected ? "bg-white/70 ring-2 ring-peach" : "hover:bg-white/50"),
            )}
          >
            <SunsetCover year={year} className="relative z-10 w-[62%] shadow-card" />
            <Vinyl className="-ml-[22%] mb-[4%] w-[58%] transition-transform duration-300 group-hover:translate-x-2" />
          </button>
        );
      })}

      <ul aria-label={t("history.next3")} className="flex items-end gap-6 pb-2">
        {SLOT_SIZES.slice(0, FUTURE_SLOTS).map((size, i) => (
          <li
            key={size}
            className={cn("flex items-center justify-center rounded-md border-2 border-dashed border-plum/35", size)}
          >
            <span className="font-display font-bold text-plum/70" style={{ fontSize: `${1.25 - i * 0.2}rem` }}>
              {lastYear + 1 + i}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export { Shelf };
