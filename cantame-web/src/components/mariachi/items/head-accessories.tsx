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

const beanie: ItemDrawing = () => (
  <>
    <path d="M56 66 Q56 16 120 12 Q184 16 184 66 Z" fill="#d8664f" stroke={EDGE} strokeWidth={1.5} />
    <path d="M84 24 L88 64 M104 16 L106 64 M120 14 L120 64 M136 16 L134 64 M156 24 L152 64" stroke="#b5503b" strokeWidth={2} />
    <rect x={52} y={58} width={136} height={20} rx={9} fill="#b5503b" stroke={EDGE} strokeWidth={1.5} />
    <circle cx={120} cy={10} r={8} fill={PEACH} />
  </>
);

const bandana: ItemDrawing = () => (
  <>
    {/* Tied across the forehead, with the knot to one side */}
    <path d="M54 66 Q120 50 186 66 L186 84 Q120 68 54 84 Z" fill={ROSE} stroke={EDGE} strokeWidth={1.5} />
    {[78, 100, 122, 144, 166].map((x) => (
      <circle key={x} cx={x} cy={70 + (x % 2) * 3} r={2.2} fill="#ffffff" opacity={0.85} />
    ))}
    <path d="M186 70 L206 60 L204 86 Z M186 76 L200 98 L188 90 Z" fill="#a82a4d" stroke={EDGE} strokeWidth={1.5} />
  </>
);

const cowboyHat: ItemDrawing = () => (
  <>
    <path d="M78 52 Q76 4 120 0 Q164 4 162 52 Z" fill="#b8793e" stroke={EDGE} strokeWidth={1.5} />
    <path d="M100 8 Q120 20 140 8" fill="none" stroke="#8a5a2a" strokeWidth={3} strokeLinecap="round" />
    <rect x={78} y={36} width={84} height={10} fill="#5a3418" />
    {/* A wide brim that curls up at the sides */}
    <path d="M42 50 Q120 72 198 50 Q190 28 168 46 Q120 58 72 46 Q50 28 42 50 Z" fill="#c98a4e" stroke={EDGE} strokeWidth={1.5} />
  </>
);

const bucketHat: ItemDrawing = () => (
  <>
    <path d="M64 54 Q66 10 120 8 Q174 10 176 54 Z" fill="#6aa0a8" stroke={EDGE} strokeWidth={1.5} />
    <ellipse cx={120} cy={54} rx={72} ry={14} fill="#558a92" stroke={EDGE} strokeWidth={1.5} />
    <path d="M80 36 L82 52 M100 30 L101 52 M120 28 L120 52 M140 30 L139 52 M160 36 L158 52" stroke="#ffffff" strokeWidth={1.5} opacity={0.5} />
  </>
);

const heartGlasses: ItemDrawing = () => (
  <>
    {[85, 155].map((cx) => (
      <g key={cx} transform={`translate(${cx} 96)`}>
        <path d="M0 18 C-30 -2 -24 -26 0 -14 C24 -26 30 -2 0 18 Z" fill={ROSE_LIGHT} fillOpacity={0.55} stroke={ROSE} strokeWidth={4} strokeLinejoin="round" />
        <path d="M-12 -8 L-4 -14" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
      </g>
    ))}
    <path d="M112 86 Q120 80 128 86" fill="none" stroke={ROSE} strokeWidth={4} strokeLinecap="round" />
    <path d="M58 84 L42 80 M182 84 L198 80" stroke={ROSE} strokeWidth={4} strokeLinecap="round" />
  </>
);

const fedora: ItemDrawing = () => (
  <>
    <path d="M76 50 Q76 6 106 6 Q120 14 134 6 Q164 6 164 50 Z" fill="#33204a" stroke={EDGE} strokeWidth={1.5} />
    <rect x={76} y={34} width={88} height={10} fill={ROSE} />
    <ellipse cx={120} cy={50} rx={92} ry={14} fill="#33204a" stroke={EDGE} strokeWidth={1.5} />
    <ellipse cx={120} cy={46} rx={74} ry={8} fill="#47285f" opacity={0.7} />
  </>
);

export const HEAD_ACCESSORIES: Record<string, ItemDrawing> = {
  "head_accessory.sombrero": sombrero,
  "head_accessory.cap": cap,
  "head_accessory.sunglasses": sunglasses,
  "head_accessory.headphones": headphones,
  "head_accessory.beanie": beanie,
  "head_accessory.bandana": bandana,
  "head_accessory.cowboy-hat": cowboyHat,
  "head_accessory.bucket-hat": bucketHat,
  "head_accessory.heart-glasses": heartGlasses,
  "head_accessory.fedora": fedora,
};
