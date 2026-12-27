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

/** The widest the row of sleeves gets: what nine used to take. Fewer sleeves stay together in the middle. */
const MAX_SPAN = 243.6;
/** Two sleeves touch with their hearts showing; farther apart than this they would look lost in the crate */
const MAX_STEP = 46;
/** How much the outermost sleeves lean, in degrees */
const MAX_TILT = 15;

/** How many sleeves to draw for `count` sealed dedications */
export function discsInBox(count: number): number {
  return Math.min(Math.max(0, Math.floor(count)), MAX_BOX_DISCS);
}

/**
 * Where each of `slots` sleeves stands in the crate: centred, closer together the fewer there are, leaning outwards a
 * little more the farther from the middle. Two sleeves sit side by side; nine fill the crate.
 */
export function sleeveSlots(slots: number): { x: number; angle: number }[] {
  const n = Math.max(0, Math.floor(slots));
  if (n === 0) return [];
  const middle = (n - 1) / 2;
  const step = n > 1 ? Math.min(MAX_STEP, MAX_SPAN / (n - 1)) : 0;
  const tilt = n > 1 ? Math.min(7.5, MAX_TILT / middle) : 0;
  return Array.from({ length: n }, (_, i) => ({ x: 200 + (i - middle) * step, angle: (i - middle) * tilt }));
}

/**
 * A crate with sealed records. Each dedication is one sleeve, up to nine. While dedications are still open, one more
 * dashed sleeve with a plus waits at the end: it is only decoration, not a button.
 * Nothing in it says who sent what: before the opening that stays secret.
 */
function SealedBox({
  count: rawCount,
  pending = false,
  decorative = false,
  className,
}: {
  count: number | undefined;
  pending?: boolean;
  /** Only a drawing: it says nothing to a screen reader, because the count it draws is not anybody's */
  decorative?: boolean;
  className?: string;
}) {
  const { t } = useTranslation();
  const count = Number.isFinite(rawCount) ? (rawCount as number) : 0;
  const n = discsInBox(count);
  const waiting = pending && n < MAX_BOX_DISCS;
  const slots = sleeveSlots(n + (waiting ? 1 : 0));

  return (
    <div className={cn("mx-auto w-full max-w-[460px]", className)}>
      <svg viewBox="0 64 400 266" {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": label(count, t) })} className="block w-full">
        {slots.slice(0, n).map(({ x, angle }, i) => (
          <g key={`disc-${i}`} transform={`translate(${x} 214) rotate(${angle})`}>
            <circle cy={-96} r={44} fill="#1e1230" stroke="#5a3a78" strokeOpacity=".7" />
            <circle cy={-96} r={15} fill="#5a3a78" />
            <circle cy={-96} r={3} fill="#1e1230" />
          </g>
        ))}
        {slots.slice(0, n).map(({ x, angle }, i) => {
          const sleeve = SLEEVES[i % SLEEVES.length]!;
          return (
            <g key={`sleeve-${i}`} transform={`translate(${x} 214) rotate(${angle})`}>
              <rect x={-31} y={-108} width={62} height={112} rx={7} fill={sleeve.fill} stroke="#33204a" strokeOpacity=".12" />
              <path d={HEART} fill={sleeve.heart} transform="translate(-12 -94) scale(.25)" />
            </g>
          );
        })}
        {waiting && (
          <g aria-hidden="true" transform={`translate(${slots[n]!.x} 214) rotate(${slots[n]!.angle})`}>
            <rect x={-31} y={-108} width={62} height={112} rx={7} fill="#fbf4f7" stroke="#5a3a78" strokeWidth={2.5} strokeDasharray="7 6" />
            <path d="M0 -68 V-36 M-16 -52 H16" stroke="#5a3a78" strokeWidth={4} strokeLinecap="round" fill="none" />
          </g>
        )}
        <path d="M30 205h340v26H30z" fill="#5a3a78" />
        <path d="M44 231h312l-16 88a8 8 0 0 1-8 6H68a8 8 0 0 1-8-6z" fill="#33204a" />
      </svg>
    </div>
  );
}

function label(count: number, t: ReturnType<typeof useTranslation>["t"]): string {
  if (count === 0) return t("box.ready");
  return t("box.sealed", { count });
}

export { SealedBox };
