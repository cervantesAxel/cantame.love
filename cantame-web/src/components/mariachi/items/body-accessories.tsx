import { EDGE, GOLD, GOLD_DARK, INK, type ItemDrawing, LEATHER, MIST, ROSE, ROSE_LIGHT, VINYL } from "./parts";

const chain: ItemDrawing = () => (
  <>
    <path d="M90 148 Q120 206 150 148" fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
    <path d="M90 148 Q120 206 150 148" fill="none" stroke="#ffffff" strokeWidth={1.5} strokeDasharray="1 7" strokeLinecap="round" opacity={0.7} />
    <circle cx={120} cy={187} r={13} fill={GOLD} stroke={GOLD_DARK} strokeWidth={2} />
    <path d="M114 186 L126 186 M120 180 L120 192" stroke={GOLD_DARK} strokeWidth={2.5} strokeLinecap="round" />
  </>
);

const guitar: ItemDrawing = () => (
  <g className="mariachi-strum">
    <g transform="rotate(-26 128 214)">
      {/* A long neck with its headstock, and the body held against the chest with its sound hole and strings */}
      <rect x={121} y={70} width={14} height={140} rx={6} fill="#4a2c18" />
      <rect x={116} y={56} width={24} height={26} rx={6} fill="#4a2c18" />
      <circle cx={122} cy={64} r={2.5} fill={GOLD} />
      <circle cx={134} cy={64} r={2.5} fill={GOLD} />
      <ellipse cx={128} cy={232} rx={42} ry={36} fill="#c98a4e" stroke={LEATHER} strokeWidth={3} />
      <ellipse cx={128} cy={208} rx={30} ry={24} fill="#c98a4e" stroke={LEATHER} strokeWidth={3} />
      <circle cx={128} cy={222} r={11} fill={VINYL} />
      <path d="M125 76 L125 246 M131 76 L131 246" stroke="#ffffff" strokeWidth={1.2} opacity={0.75} />
      <rect x={114} y={246} width={28} height={7} rx={3.5} fill="#4a2c18" />
    </g>
  </g>
);

const scarf: ItemDrawing = () => (
  <>
    <rect x={80} y={146} width={80} height={22} rx={11} fill={ROSE} stroke={EDGE} strokeWidth={1.5} />
    <rect x={128} y={158} width={22} height={52} rx={9} fill={ROSE_LIGHT} stroke={EDGE} strokeWidth={1.5} />
    <path d="M130 178 L148 178 M130 190 L148 190" stroke="#ffffff" strokeWidth={3} opacity={0.7} />
  </>
);

const beltBuckle: ItemDrawing = () => (
  <>
    <rect x={78} y={206} width={84} height={14} rx={3} fill={LEATHER} stroke={EDGE} strokeWidth={1.5} />
    <rect x={106} y={202} width={28} height={22} rx={5} fill={GOLD} stroke={GOLD_DARK} strokeWidth={2} />
    <rect x={112} y={208} width={16} height={10} rx={3} fill="none" stroke={GOLD_DARK} strokeWidth={2} />
  </>
);

/* Where the necklaces hang: a curve from one side of the neck to the other, dipping to the chest */
function onNecklace(t: number): [number, number] {
  return [90 + 60 * t, 148 + 116 * t * (1 - t)];
}

const pearls: ItemDrawing = () => (
  <>
    {Array.from({ length: 9 }, (_, i) => onNecklace(i / 8)).map(([x, y]) => (
      <circle key={x} cx={x} cy={y} r={5} fill="#fbeee0" stroke="rgb(36 26 51 / 0.35)" strokeWidth={1.2} />
    ))}
  </>
);

const studdedBelt: ItemDrawing = () => (
  <>
    <rect x={78} y={206} width={84} height={14} rx={3} fill={INK} stroke={EDGE} strokeWidth={1.5} />
    {[86, 96, 144, 154].map((x) => (
      <circle key={x} cx={x} cy={213} r={2.6} fill={MIST} />
    ))}
    <rect x={106} y={202} width={28} height={22} rx={4} fill={MIST} stroke="#8f9bd1" strokeWidth={2} />
    <path d="M113 213 L127 213" stroke="#8f9bd1" strokeWidth={3} strokeLinecap="round" />
  </>
);

const microphone: ItemDrawing = () => (
  <g transform="rotate(18 142 200)">
    {/* Held up in front of the chest: a grille ball on a handle */}
    <rect x={137} y={186} width={10} height={38} rx={5} fill={INK} stroke={EDGE} strokeWidth={1.5} />
    <circle cx={142} cy={178} r={13} fill={MIST} stroke="#8f9bd1" strokeWidth={2} />
    <path d="M132 174 L152 174 M132 181 L152 181 M142 166 L142 190" stroke="#8f9bd1" strokeWidth={1.2} />
  </g>
);

const boombox: ItemDrawing = () => (
  <>
    <path d="M98 192 Q120 172 142 192" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <rect x={86} y={190} width={68} height={36} rx={7} fill="#3b3558" stroke={EDGE} strokeWidth={1.5} />
    {[104, 136].map((x) => (
      <g key={x}>
        <circle cx={x} cy={208} r={11} fill={VINYL} stroke={MIST} strokeWidth={1.5} />
        <circle cx={x} cy={208} r={4} fill={MIST} />
      </g>
    ))}
    <rect x={113} y={198} width={14} height={6} rx={2} fill={GOLD} />
  </>
);

const trumpet: ItemDrawing = () => (
  <g transform="rotate(-8 128 190)">
    {/* A brass tube with its three valves and a wide bell pointing out to one side */}
    <path d="M86 212 L142 190" stroke={GOLD} strokeWidth={9} strokeLinecap="round" />
    <path d="M140 178 L168 164 L170 206 L142 198 Z" fill={GOLD} stroke={GOLD_DARK} strokeWidth={2} strokeLinejoin="round" />
    {[100, 110, 120].map((x) => (
      <circle key={x} cx={x} cy={245.8 - 0.393 * x} r={3.4} fill={GOLD_DARK} />
    ))}
  </g>
);

const glowNecklace: ItemDrawing = () => (
  <>
    <path d="M90 148 Q120 206 150 148" fill="none" stroke="#5ef0e0" strokeWidth={4} strokeLinecap="round" />
    {Array.from({ length: 5 }, (_, i) => onNecklace((i + 1) / 6)).map(([x, y]) => (
      <circle key={x} cx={x} cy={y} r={3} fill={ROSE_LIGHT} />
    ))}
    <circle cx={120} cy={187} r={9} fill="#5ef0e0" opacity={0.85} />
    <circle cx={120} cy={187} r={4} fill="#ffffff" />
  </>
);

export const BODY_ACCESSORIES: Record<string, ItemDrawing> = {
  "body_accessory.chain": chain,
  "body_accessory.guitar": guitar,
  "body_accessory.scarf": scarf,
  "body_accessory.belt-buckle": beltBuckle,
  "body_accessory.pearls": pearls,
  "body_accessory.studded-belt": studdedBelt,
  "body_accessory.microphone": microphone,
  "body_accessory.boombox": boombox,
  "body_accessory.trumpet": trumpet,
  "body_accessory.glow-necklace": glowNecklace,
};
