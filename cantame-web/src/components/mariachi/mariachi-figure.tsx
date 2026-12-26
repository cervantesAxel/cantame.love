import { cn } from "@/lib/cn";
import { drawableLook, GENERIC_LOOK } from "@/lib/mariachi";
import { danceOf } from "@/lib/mariachi-dance";
import type { Look } from "@/types/portrait";
import { DEFAULT_SKIN, DRAWABLE_IDS, DRAWINGS, TONES } from "./items";
import { INK, MIST, ROSE_LIGHT } from "./items/parts";

type Dance = ReturnType<typeof danceOf>;

type MariachiFigureProps = {
  /** null draws the generic figure: nothing to show yet, or not allowed to see it */
  look: Look | null;
  /** What a screen reader says. Without it the drawing is decoration. */
  label?: string;
  /** The figure dances on its base to a steady beat, the dance its clothes ask for. It stays still for people who prefer so. */
  animate?: boolean;
  className?: string;
};

function Item({ id, skin }: { id: string | null; skin: string }) {
  const Drawing = id ? DRAWINGS[id] : undefined;
  return Drawing ? <>{Drawing({ skin })}</> : null;
}

/** What stands around the figure for its dance: the disco ball and its lights, the equalizer of the booth, the sparks of the stage */
function Stage({ dance }: { dance: Dance }) {
  if (dance === "disco") {
    return (
      <g aria-hidden="true">
        <ellipse className="mariachi-light mariachi-light-1" cx={78} cy={296} rx={52} ry={9} fill="#f0708d" />
        <ellipse className="mariachi-light mariachi-light-2" cx={120} cy={298} rx={52} ry={9} fill="#f8b98c" />
        <ellipse className="mariachi-light mariachi-light-3" cx={162} cy={296} rx={52} ry={9} fill="#b79ad0" />
        <path d="M18 -20 V6" stroke="#8d7a99" strokeWidth={2} />
        <g className="mariachi-ball">
          <circle cx={18} cy={20} r={16} fill="#d9d2e2" stroke="#8d7a99" strokeWidth={1.5} />
          <path d="M2 20 H34 M18 4 V36 M6 11 Q18 17 30 11 M6 29 Q18 23 30 29" stroke="#ffffff" strokeWidth={1.2} fill="none" opacity={0.8} />
          <circle cx={12} cy={14} r={3} fill="#ffffff" opacity={0.9} />
        </g>
      </g>
    );
  }
  if (dance === "dj") {
    const bars = [
      { x: 6, n: 1 },
      { x: 20, n: 2 },
      { x: 34, n: 3 },
      { x: 192, n: 3 },
      { x: 206, n: 2 },
      { x: 220, n: 1 },
    ];
    return (
      <g aria-hidden="true" fill="#b79ad0">
        {bars.map((bar) => (
          <rect key={bar.x} className={`mariachi-bar mariachi-bar-${bar.n}`} x={bar.x} y={236} width={10} height={60} rx={4} />
        ))}
      </g>
    );
  }
  if (dance === "rock") {
    return (
      <g aria-hidden="true" fill="#f8b98c">
        <path className="mariachi-spark mariachi-spark-1" d="M24 70 l5 14 14 5 -14 5 -5 14 -5 -14 -14 -5 14 -5 Z" />
        <path className="mariachi-spark mariachi-spark-2" d="M214 120 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4 Z" />
      </g>
    );
  }
  return null;
}

/** Three notes that rise from the sides of the figure and fade, out of step with each other so the air is never empty */
function Notes() {
  return (
    <g aria-hidden="true" strokeWidth={4} strokeLinecap="round">
      <g transform="translate(26 120)" fill="#f0708d" stroke="#f0708d">
        <g className="mariachi-note mariachi-note-1">
          <circle cx={0} cy={0} r={6} stroke="none" />
          <path d="M6 0 V-24 q10 2 10 12" fill="none" />
        </g>
      </g>
      <g transform="translate(206 150)" fill="#f8b98c" stroke="#f8b98c">
        <g className="mariachi-note mariachi-note-2">
          <circle cx={0} cy={0} r={5} stroke="none" />
          <path d="M5 0 V-20 q9 2 9 10" fill="none" />
        </g>
      </g>
      <g transform="translate(36 190)" fill="#f0708d" stroke="#f0708d">
        <g className="mariachi-note mariachi-note-3">
          <circle cx={0} cy={0} r={5.5} stroke="none" />
          <path d="M5.5 0 V-22 q9 2 9 11" fill="none" />
        </g>
      </g>
    </g>
  );
}

/**
 * The mariachi, drawn like a vinyl toy: a huge square head with two round eyes and no mouth, a small body, stubby
 * limbs and a round base to stand on. It only draws: which clothes it wears is decided by the API.
 */
function MariachiFigure({ look, label, animate = false, className }: MariachiFigureProps) {
  const worn = drawableLook(look ?? GENERIC_LOOK, (id) => DRAWABLE_IDS.has(id));
  const skin = TONES[worn.tone ?? ""] ?? DEFAULT_SKIN;
  const dance = animate ? danceOf(worn) : undefined;

  return (
    <svg
      viewBox="0 -20 240 340"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      data-dance={dance}
      className={cn("block h-auto w-full overflow-visible", className)}
    >
      {/* The base, like the disc a vinyl figure stands on */}
      <ellipse cx={120} cy={302} rx={90} ry={14} fill="#c9b3d6" />
      <ellipse cx={120} cy={296} rx={90} ry={14} fill={MIST} />
      <ellipse cx={120} cy={296} rx={90} ry={14} fill="none" stroke="#ffffff" strokeWidth={2} opacity={0.6} />

      {animate && <Stage dance={danceOf(worn)} />}
      {animate && <Notes />}

      {/* Pacing from side to side on the base; the step and the tilt follow the beat. Only the figure moves, not its base. */}
      <g className={animate ? "mariachi-pace" : undefined}>
        <g className={animate ? "mariachi-step" : undefined}>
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
      </g>
    </svg>
  );
}

export { MariachiFigure };
