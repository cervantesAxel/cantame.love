import { EDGE, GOLD, GOLD_DARK, INK, type ItemDrawing, JacketPanels, MIST, PLUM, VINYL } from "./parts";

const leatherBlack: ItemDrawing = () => (
  <JacketPanels fill={VINYL} gap={13}>
    {/* Lapels, a silver zip and studs on the shoulders */}
    <path d="M84 150 L104 142 L112 176 Z M156 150 L136 142 L128 176 Z" fill="#3a2a4f" stroke={EDGE} strokeWidth={1.5} />
    <path d="M107 180 L106 228 M133 180 L134 228" stroke={MIST} strokeWidth={2.5} strokeLinecap="round" />
    {[
      [70, 158],
      [170, 158],
      [66, 176],
      [174, 176],
    ].map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r={2.5} fill={MIST} />
    ))}
  </JacketPanels>
);

const charroJacket: ItemDrawing = () => (
  <JacketPanels fill={INK} gap={13}>
    {/* The gold trim of a charro jacket: edge of the opening, cuffs and buttons */}
    <path d="M107 142 L106 228 M133 142 L134 228" stroke={GOLD} strokeWidth={3.5} strokeLinecap="round" />
    <path d="M52 200 L80 206 M188 200 L160 206" stroke={GOLD} strokeWidth={3.5} strokeLinecap="round" />
    {[158, 178, 198, 218].map((y) => (
      <g key={y}>
        <circle cx={96} cy={y} r={3.5} fill={GOLD} stroke={GOLD_DARK} />
        <circle cx={144} cy={y} r={3.5} fill={GOLD} stroke={GOLD_DARK} />
      </g>
    ))}
  </JacketPanels>
);

const bomber: ItemDrawing = () => (
  <>
    <JacketPanels fill="#3b6e5a" gap={2}>
      {/* A zip down the middle, ribbed cuffs and hem */}
      <path d="M120 142 L120 228" stroke={MIST} strokeWidth={2.5} />
      <rect x={82} y={218} width={76} height={12} rx={6} fill="#2c5445" />
      <rect x={50} y={198} width={28} height={10} rx={5} fill="#2c5445" transform="rotate(8 64 203)" />
      <rect x={162} y={198} width={28} height={10} rx={5} fill="#2c5445" transform="rotate(-8 176 203)" />
      <rect x={96} y={138} width={48} height={12} rx={6} fill="#2c5445" />
    </JacketPanels>
  </>
);

const blazer: ItemDrawing = () => (
  <JacketPanels fill={PLUM} gap={16}>
    {/* Notched lapels, a pocket handkerchief and a gold button */}
    <path d="M86 152 L108 142 L116 188 L100 176 Z M154 152 L132 142 L124 188 L140 176 Z" fill="#47285f" stroke={EDGE} strokeWidth={1.5} />
    <path d="M140 186 L152 186 L150 196 L142 196 Z" fill="#ffffff" />
    <circle cx={118} cy={204} r={3.5} fill={GOLD} stroke={GOLD_DARK} />
  </JacketPanels>
);

export const OUTERWEAR: Record<string, ItemDrawing> = {
  "outerwear.leather-black": leatherBlack,
  "outerwear.charro-jacket": charroJacket,
  "outerwear.bomber": bomber,
  "outerwear.blazer": blazer,
};
