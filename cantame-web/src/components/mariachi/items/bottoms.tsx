import { EDGE, GOLD, type ItemDrawing, INK, MIST, PLUM, VINYL } from "./parts";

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

const leatherPants: ItemDrawing = () => (
  <>
    <Legs fill={VINYL} />
    {/* A shine down each leg, the way leather catches the light */}
    <path d="M94 222 L94 268 M146 222 L146 268" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" opacity={0.3} />
  </>
);

const cargo: ItemDrawing = () => (
  <>
    <Legs fill="#7a7a52" />
    {/* A big pocket on the outside of each leg, with its flap */}
    <rect x={86} y={236} width={14} height={20} rx={3} fill="#68683f" stroke={EDGE} strokeWidth={1.5} />
    <rect x={140} y={236} width={14} height={20} rx={3} fill="#68683f" stroke={EDGE} strokeWidth={1.5} />
    <path d="M86 244 L100 244 M140 244 L154 244" stroke={EDGE} strokeWidth={1.5} />
  </>
);

const baggyJeans: ItemDrawing = () => (
  <>
    {/* Wider than the rest and long enough to fall over the shoes */}
    <rect x={78} y={210} width={40} height={78} rx={16} fill="#5b7bb0" stroke={EDGE} strokeWidth={1.5} />
    <rect x={122} y={210} width={40} height={78} rx={16} fill="#5b7bb0" stroke={EDGE} strokeWidth={1.5} />
    <path d="M98 224 L98 280 M142 224 L142 280" stroke="#9db6d8" strokeWidth={1.5} strokeDasharray="4 4" />
    <path d="M80 270 Q98 276 116 270 M124 270 Q142 276 160 270" fill="none" stroke="#4a6a9a" strokeWidth={2} />
  </>
);

const metallicPants: ItemDrawing = () => (
  <>
    <defs>
      <linearGradient id="mariachi-metal" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#8f9bd1" />
        <stop offset="0.5" stopColor={MIST} />
        <stop offset="1" stopColor="#8f9bd1" />
      </linearGradient>
    </defs>
    <Legs fill="url(#mariachi-metal)" />
  </>
);

const westernJeans: ItemDrawing = () => (
  <>
    <Legs fill="#3b5d96" />
    {/* Contrast stitching, and a slight flare at the ankle for the boots to come out of */}
    <path d="M100 222 L100 270 M140 222 L140 270" stroke="#e0944a" strokeWidth={1.5} strokeDasharray="4 3" />
    <path d="M84 268 Q100 278 116 268 M124 268 Q140 278 156 268" fill="none" stroke="#e0944a" strokeWidth={1.5} />
  </>
);

const creamSlacks: ItemDrawing = () => (
  <>
    <Legs fill="#ede0c8" />
    <path d="M100 224 L100 276 M140 224 L140 276" stroke="#c9b891" strokeWidth={2} />
  </>
);

export const BOTTOMS: Record<string, ItemDrawing> = {
  "bottom.jeans": jeans,
  "bottom.ripped-jeans": rippedJeans,
  "bottom.charro-pants": charroPants,
  "bottom.joggers": joggers,
  "bottom.slacks": slacks,
  "bottom.leather-pants": leatherPants,
  "bottom.cargo": cargo,
  "bottom.baggy-jeans": baggyJeans,
  "bottom.metallic-pants": metallicPants,
  "bottom.western-jeans": westernJeans,
  "bottom.cream-slacks": creamSlacks,
};
