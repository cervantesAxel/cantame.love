import { EDGE, GOLD, GOLD_DARK, type ItemDrawing, LEATHER, ROSE, ROSE_LIGHT, VINYL } from "./parts";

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

export const BODY_ACCESSORIES: Record<string, ItemDrawing> = {
  "body_accessory.chain": chain,
  "body_accessory.guitar": guitar,
  "body_accessory.scarf": scarf,
  "body_accessory.belt-buckle": beltBuckle,
};
