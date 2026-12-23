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
    // On a phone only the shelf slides sideways, one sleeve at a time; from 768px it wraps like before
    <div className="-mx-5 flex snap-x snap-mandatory items-end gap-6 overflow-x-auto px-5 pt-2 pb-8 [scrollbar-width:none] sm:-mx-8 sm:px-8 md:mx-0 md:snap-none md:flex-wrap md:gap-x-10 md:gap-y-10 md:overflow-visible md:p-0 [&::-webkit-scrollbar]:hidden">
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
            className="group relative flex w-[78%] shrink-0 cursor-pointer snap-center items-end rounded-2xl p-2 outline-none focus-visible:ring-4 focus-visible:ring-rose/40 sm:w-[26rem] md:w-[min(100%,26rem)] md:shrink md:snap-align-none"
          >
            {/* No box behind it: the chosen one lifts its sleeve and pulls the record out a little more */}
            <SunsetCover
              year={year}
              className={cn("relative z-10 w-[62%] shadow-card transition duration-300", selected && serenades.length > 1 && "-translate-y-2")}
            />
            <Vinyl
              covers={serenade.covers}
              ring={serenade.dedicationCount > 0 ? t("history.discRing", { count: serenade.dedicationCount, year }) : undefined}
              className={cn(
                "-ml-[22%] mb-[4%] w-[58%] transition-transform duration-300",
                selected && serenades.length > 1 ? "translate-x-3" : "group-hover:translate-x-2",
              )}
            />
          </button>
        );
      })}

      <ul aria-label={t("history.next3")} className="flex shrink-0 items-end gap-6 pb-2 pr-5 md:pr-0">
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
