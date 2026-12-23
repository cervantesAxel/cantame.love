import { useTranslation } from "react-i18next";
import { cn } from "@/lib/cn";
import { HEART } from "./cover-art";

/** The crate draws at most this many sleeves. After that, only the number grows. */
export const MAX_BOX_DISCS = 9;

const SLEEVES = [
  { fill: "#f8b98c", heart: "#c2325a" },
  { fill: "#c08fc6", heart: "#ffffff" },
  { fill: "#f0708d", heart: "#ffffff" },
  { fill: "#ffd0ba", heart: "#c2325a" },
  { fill: "#c2325a", heart: "#ffd0ba" },
  { fill: "#ee8e97", heart: "#ffffff" },
  { fill: "#e3d3ea", heart: "#c2325a" },
  { fill: "#f8b98c", heart: "#33204a" },
  { fill: "#c08fc6", heart: "#ffd0ba" },
] as const;

/** How many sleeves to draw for `count` sealed dedications */
export function discsInBox(count: number): number {
  return Math.min(Math.max(0, Math.floor(count)), MAX_BOX_DISCS);
}

/**
 * A crate with sealed records. Each dedication is one sleeve, up to nine; the label says the real number.
 * Nothing in it says who sent what: before the opening that stays secret.
 */
function SealedBox({ count: rawCount, opensOn, className }: { count: number | undefined; opensOn: string; className?: string }) {
  const { t } = useTranslation();
  const count = Number.isFinite(rawCount) ? (rawCount as number) : 0;
  const n = discsInBox(count);
  const spread = n > 1 ? 168 : 0;

  return (
    <div className={cn("relative mx-auto w-full max-w-[460px]", className)}>
      <svg viewBox="0 0 400 330" role="img" aria-label={label(count, t)} className="block w-full">
        {Array.from({ length: n }, (_, i) => {
          const t01 = n > 1 ? i / (n - 1) : 0.5;
          const x = 200 + (t01 - 0.5) * spread * 1.45;
          const angle = (t01 - 0.5) * 30;
          return (
            <g key={`disc-${i}`} transform={`translate(${x} 214) rotate(${angle})`}>
              <circle cy={-96} r={44} fill="#1e1230" stroke="#5a3a78" strokeOpacity=".7" />
              <circle cy={-96} r={15} fill="#5a3a78" />
              <circle cy={-96} r={3} fill="#1e1230" />
            </g>
          );
        })}
        {Array.from({ length: n }, (_, i) => {
          const t01 = n > 1 ? i / (n - 1) : 0.5;
          const x = 200 + (t01 - 0.5) * spread * 1.45;
          const angle = (t01 - 0.5) * 30;
          const sleeve = SLEEVES[i % SLEEVES.length]!;
          return (
            <g key={`sleeve-${i}`} transform={`translate(${x} 214) rotate(${angle})`}>
              <rect x={-31} y={-108} width={62} height={112} rx={7} fill={sleeve.fill} stroke="#33204a" strokeOpacity=".12" />
              <path d={HEART} fill={sleeve.heart} transform="translate(-12 -94) scale(.25)" />
            </g>
          );
        })}
        <path d="M30 205h340v26H30z" fill="#5a3a78" />
        <path d="M44 231h312l-16 88a8 8 0 0 1-8 6H68a8 8 0 0 1-8-6z" fill="#33204a" />
      </svg>

      <div className="absolute inset-x-0 bottom-[8%] flex justify-center">
        <p className="rounded-xl bg-white px-5 py-2.5 text-center shadow-card">
          <span className="block font-display text-[1.05rem] leading-tight font-extrabold text-plum">{label(count, t)}</span>
          <span className="block text-[0.72rem] text-ink-soft">
            {count > 0 ? t("box.opens", { date: opensOn }) : t("box.empty")}
          </span>
        </p>
      </div>
    </div>
  );
}

function label(count: number, t: ReturnType<typeof useTranslation>["t"]): string {
  if (count === 0) return t("box.ready");
  return t("box.sealed", { count });
}

export { SealedBox };
