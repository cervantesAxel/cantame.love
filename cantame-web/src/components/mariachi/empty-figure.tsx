import { cn } from "@/lib/cn";

type EmptyFigureProps = {
  /** What a screen reader says. Without it the drawing is decoration. */
  label?: string;
  className?: string;
};

const PLUM = "#5a3a78";

/**
 * The place of a figure that has nothing to wear yet: a dashed silhouette with a question mark, the same size as the
 * real figure so nothing moves when it is dressed. It is not a figure dimmed down: a dimmed generic one looked like
 * a mariachi the person had not chosen.
 */
function EmptyFigure({ label, className }: EmptyFigureProps) {
  return (
    <svg
      viewBox="0 -20 240 340"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("block h-auto w-full overflow-visible", className)}
    >
      <g
        fill={PLUM}
        fillOpacity={0.07}
        stroke={PLUM}
        strokeOpacity={0.5}
        strokeWidth={3}
        strokeDasharray="9 8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <ellipse cx={120} cy={296} rx={90} ry={14} />
        <rect x={40} y={18} width={160} height={130} rx={56} />
        <rect x={68} y={156} width={104} height={96} rx={22} />
        <rect x={40} y={170} width={24} height={70} rx={12} />
        <rect x={176} y={170} width={24} height={70} rx={12} />
        <rect x={80} y={252} width={34} height={38} rx={10} />
        <rect x={126} y={252} width={34} height={38} rx={10} />
      </g>
      <text x={120} y={112} textAnchor="middle" fontSize={88} fontWeight={800} fill={PLUM} fillOpacity={0.65} className="font-display">
        ?
      </text>
    </svg>
  );
}

export { EmptyFigure };
