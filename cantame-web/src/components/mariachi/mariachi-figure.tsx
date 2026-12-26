import { cn } from "@/lib/cn";
import { drawableLook, GENERIC_LOOK } from "@/lib/mariachi";
import type { Look } from "@/types/portrait";
import { DEFAULT_SKIN, DRAWABLE_IDS, DRAWINGS, TONES } from "./items";
import { INK, MIST, ROSE_LIGHT } from "./items/parts";

type MariachiFigureProps = {
  /** null draws the generic figure: nothing to show yet, or not allowed to see it */
  look: Look | null;
  /** What a screen reader says. Without it the drawing is decoration. */
  label?: string;
  /** The figure hops a little, as if it were waiting for the music. It stays still for people who prefer so. */
  animate?: boolean;
  className?: string;
};

function Item({ id, skin }: { id: string | null; skin: string }) {
  const Drawing = id ? DRAWINGS[id] : undefined;
  return Drawing ? <>{Drawing({ skin })}</> : null;
}

/**
 * The mariachi, drawn like a vinyl toy: a huge square head with two round eyes and no mouth, a small body, stubby
 * limbs and a round base to stand on. It only draws: which clothes it wears is decided by the API.
 */
function MariachiFigure({ look, label, animate = false, className }: MariachiFigureProps) {
  const worn = drawableLook(look ?? GENERIC_LOOK, (id) => DRAWABLE_IDS.has(id));
  const skin = TONES[worn.tone ?? ""] ?? DEFAULT_SKIN;

  return (
    <svg
      viewBox="0 -20 240 340"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      className={cn("block h-auto w-full", className)}
    >
      {/* The base, like the disc a vinyl figure stands on */}
      <ellipse cx={120} cy={302} rx={90} ry={14} fill="#c9b3d6" />
      <ellipse cx={120} cy={296} rx={90} ry={14} fill={MIST} />
      <ellipse cx={120} cy={296} rx={90} ry={14} fill="none" stroke="#ffffff" strokeWidth={2} opacity={0.6} />

      <g className={animate ? "mariachi-bob" : undefined}>
        <Item id={worn.bottom} skin={skin} />
        <Item id={worn.shoes} skin={skin} />
        <Item id={worn.shirt} skin={skin} />
        <Item id={worn.outerwear} skin={skin} />

        {/* The hands come out of the sleeves */}
        <circle cx={62} cy={218} r={12} fill={skin} stroke="rgb(36 26 51 / 0.16)" strokeWidth={1.5} />
        <circle cx={178} cy={218} r={12} fill={skin} stroke="rgb(36 26 51 / 0.16)" strokeWidth={1.5} />

        <Item id={worn.bodyAccessory} skin={skin} />

        {/* The head: wide and square, with its hair, rosy cheeks and two round eyes */}
        <rect x={40} y={18} width={160} height={130} rx={56} fill={skin} stroke="rgb(36 26 51 / 0.16)" strokeWidth={1.5} />
        <path d="M42 84 Q38 22 120 18 Q202 22 198 84 Q186 52 120 52 Q54 52 42 84 Z" fill="#2b1b3a" />
        <circle cx={66} cy={114} r={12} fill={ROSE_LIGHT} opacity={0.4} />
        <circle cx={174} cy={114} r={12} fill={ROSE_LIGHT} opacity={0.4} />
        <circle cx={88} cy={94} r={11} fill={INK} />
        <circle cx={152} cy={94} r={11} fill={INK} />
        <circle cx={91.5} cy={89.5} r={3.5} fill="#ffffff" />
        <circle cx={155.5} cy={89.5} r={3.5} fill="#ffffff" />
        {/* The shine of the vinyl */}
        <ellipse cx={80} cy={40} rx={24} ry={9} fill="#ffffff" opacity={0.35} transform="rotate(-18 80 40)" />

        <Item id={worn.headAccessory} skin={skin} />
      </g>
    </svg>
  );
}

export { MariachiFigure };
