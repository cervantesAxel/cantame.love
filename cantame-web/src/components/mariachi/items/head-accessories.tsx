import { EDGE, GOLD, GOLD_DARK, INK, type ItemDrawing, PEACH, PLUM_MID, ROSE, ROSE_LIGHT, VINYL } from "./parts";

const sombrero: ItemDrawing = () => (
  <>
    {/* The crown rises over the head and the wide brim sits on top of it */}
    <path d="M70 46 Q70 -6 120 -10 Q170 -6 170 46 Z" fill={INK} stroke={EDGE} strokeWidth={1.5} />
    <path d="M71 28 Q120 38 169 28 L170 40 Q120 50 70 40 Z" fill={GOLD} stroke={GOLD_DARK} strokeWidth={1.5} />
    <ellipse cx={120} cy={46} rx={114} ry={19} fill={INK} stroke={GOLD} strokeWidth={3} />
    <ellipse cx={120} cy={42} rx={96} ry={12} fill="#3a2a4f" opacity={0.7} />
    <circle cx={120} cy={34} r={5} fill={ROSE} stroke={GOLD_DARK} strokeWidth={1.5} />
  </>
);

const cap: ItemDrawing = () => (
  <>
    <path d="M50 64 Q52 12 120 10 Q188 12 190 64 Z" fill={PLUM_MID} stroke={EDGE} strokeWidth={1.5} />
    <circle cx={120} cy={12} r={5} fill={ROSE} />
    <path d="M120 14 L120 62" stroke="#47285f" strokeWidth={2} />
    {/* The flat brim pointing at whoever is looking */}
    <path d="M46 62 Q120 56 194 62 Q200 78 120 90 Q40 78 46 62 Z" fill={ROSE} stroke={EDGE} strokeWidth={1.5} />
  </>
);

const sunglasses: ItemDrawing = () => (
  <>
    <rect x={58} y={78} width={54} height={34} rx={14} fill={VINYL} stroke={EDGE} strokeWidth={1.5} />
    <rect x={128} y={78} width={54} height={34} rx={14} fill={VINYL} stroke={EDGE} strokeWidth={1.5} />
    <path d="M112 90 Q120 84 128 90" fill="none" stroke={VINYL} strokeWidth={4} strokeLinecap="round" />
    <path d="M58 88 L42 84 M182 88 L198 84" stroke={VINYL} strokeWidth={4} strokeLinecap="round" />
    <path d="M66 86 L80 86 M136 86 L150 86" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" opacity={0.55} />
  </>
);

const headphones: ItemDrawing = () => (
  <>
    <path d="M44 96 Q44 4 120 4 Q196 4 196 96" fill="none" stroke={PEACH} strokeWidth={11} strokeLinecap="round" />
    <rect x={24} y={74} width={30} height={52} rx={13} fill={ROSE} stroke={EDGE} strokeWidth={1.5} />
    <rect x={186} y={74} width={30} height={52} rx={13} fill={ROSE} stroke={EDGE} strokeWidth={1.5} />
    <rect x={30} y={84} width={10} height={32} rx={5} fill={ROSE_LIGHT} />
    <rect x={200} y={84} width={10} height={32} rx={5} fill={ROSE_LIGHT} />
  </>
);

export const HEAD_ACCESSORIES: Record<string, ItemDrawing> = {
  "head_accessory.sombrero": sombrero,
  "head_accessory.cap": cap,
  "head_accessory.sunglasses": sunglasses,
  "head_accessory.headphones": headphones,
};
