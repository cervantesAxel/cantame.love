import { EDGE, GOLD, type ItemDrawing, INK, PLUM } from "./parts";

/* Two stubby legs; a pair of trousers is these two capsules with a different color and some marks */
function Legs({ fill }: { fill: string }) {
  return (
    <>
      <rect x={84} y={210} width={32} height={72} rx={14} fill={fill} stroke={EDGE} strokeWidth={1.5} />
      <rect x={124} y={210} width={32} height={72} rx={14} fill={fill} stroke={EDGE} strokeWidth={1.5} />
    </>
  );
}

const jeans: ItemDrawing = () => (
  <>
    <Legs fill="#4a6a9a" />
    <path d="M100 222 L100 270 M140 222 L140 270" stroke="#7d9ac4" strokeWidth={1.5} strokeDasharray="4 4" />
  </>
);

const rippedJeans: ItemDrawing = () => (
  <>
    <Legs fill="#3a557f" />
    {/* Torn knees: the lighter lining shows through */}
    <path d="M88 246 L110 244 L108 256 L90 258 Z M130 240 L152 244 L150 254 L132 252 Z" fill="#9db6d8" />
    <path d="M90 250 L108 250 M132 246 L150 248" stroke="#3a557f" strokeWidth={1.5} strokeDasharray="3 3" />
  </>
);

const charroPants: ItemDrawing = () => (
  <>
    <Legs fill={INK} />
    {/* The side line of gold buttons that charro trousers have */}
    {[226, 240, 254, 268].map((y) => (
      <g key={y}>
        <circle cx={88} cy={y} r={2.5} fill={GOLD} />
        <circle cx={152} cy={y} r={2.5} fill={GOLD} />
      </g>
    ))}
  </>
);

const joggers: ItemDrawing = () => (
  <>
    <Legs fill="#6d6480" />
    <path d="M89 220 L89 274 M151 220 L151 274" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" />
    {/* Cuffs at the ankles */}
    <rect x={84} y={268} width={32} height={10} rx={5} fill="#574f69" />
    <rect x={124} y={268} width={32} height={10} rx={5} fill="#574f69" />
  </>
);

const slacks: ItemDrawing = () => (
  <>
    <Legs fill="#3b3558" />
    <path d="M100 224 L100 276 M140 224 L140 276" stroke={PLUM} strokeWidth={2} />
  </>
);

export const BOTTOMS: Record<string, ItemDrawing> = {
  "bottom.jeans": jeans,
  "bottom.ripped-jeans": rippedJeans,
  "bottom.charro-pants": charroPants,
  "bottom.joggers": joggers,
  "bottom.slacks": slacks,
};
