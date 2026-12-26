import { Arms, EDGE, INK, type ItemDrawing, MIST, PEACH, PEACH_SOFT, PAPER, PLUM_MID, ROSE, ROSE_LIGHT, Torso } from "./parts";

const teeWhite: ItemDrawing = () => (
  <>
    <Arms fill="#ffffff" />
    <Torso fill="#ffffff" />
  </>
);

const bandTee: ItemDrawing = () => (
  <>
    <Arms fill={INK} />
    <Torso fill={INK} />
    {/* A rose star on the chest, like the shirt of a band */}
    <path
      d="M120 164 L126 178 L141 179 L129.5 188.5 L133 203 L120 195 L107 203 L110.5 188.5 L99 179 L114 178 Z"
      fill={ROSE}
    />
  </>
);

const western: ItemDrawing = () => (
  <>
    <defs>
      <pattern id="mariachi-plaid" width={16} height={16} patternUnits="userSpaceOnUse">
        <rect width={16} height={16} fill={PEACH} />
        <rect width={16} height={5} y={5} fill={ROSE} opacity={0.5} />
        <rect width={5} height={16} x={5} fill={ROSE} opacity={0.5} />
      </pattern>
    </defs>
    <Arms fill="url(#mariachi-plaid)" />
    <Torso fill="url(#mariachi-plaid)" />
    {/* Pearl snaps and a pointed yoke, the marks of a western shirt */}
    <path d="M82 160 L120 182 L158 160" fill="none" stroke={ROSE} strokeWidth={3} strokeLinecap="round" />
    {[196, 214].map((y) => (
      <circle key={y} cx={120} cy={y} r={3.5} fill="#ffffff" stroke={EDGE} />
    ))}
  </>
);

const hoodie: ItemDrawing = () => (
  <>
    <Arms fill={PLUM_MID} />
    <Torso fill={PLUM_MID} />
    {/* The hood around the neck, the strings and the pocket */}
    <ellipse cx={120} cy={146} rx={36} ry={12} fill="#47285f" />
    <path d="M110 152 L108 178 M130 152 L132 178" stroke={MIST} strokeWidth={3} strokeLinecap="round" />
    <rect x={92} y={194} width={56} height={24} rx={12} fill="#47285f" />
  </>
);

const dressShirt: ItemDrawing = () => (
  <>
    <Arms fill={PAPER} />
    <Torso fill={PAPER} />
    <path d="M96 142 L120 168 L144 142 L134 140 L120 154 L106 140 Z" fill="#ffffff" stroke={EDGE} strokeWidth={1.5} />
    {[184, 202, 220].map((y) => (
      <circle key={y} cx={120} cy={y} r={3} fill={MIST} stroke={EDGE} />
    ))}
    {/* A rose bow tie */}
    <path d="M120 160 L104 152 L104 168 Z M120 160 L136 152 L136 168 Z" fill={ROSE} />
    <circle cx={120} cy={160} r={4.5} fill="#a82a4d" />
  </>
);

const sparkle: ItemDrawing = () => (
  <>
    <defs>
      <linearGradient id="mariachi-sparkle" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={PEACH_SOFT} />
        <stop offset="0.55" stopColor={ROSE_LIGHT} />
        <stop offset="1" stopColor={ROSE} />
      </linearGradient>
    </defs>
    <Arms fill="url(#mariachi-sparkle)" />
    <Torso fill="url(#mariachi-sparkle)" />
    {[
      [100, 170],
      [138, 176],
      [118, 196],
      [96, 210],
      [144, 208],
      [64, 184],
      [176, 188],
    ].map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r={3} fill="#ffffff" opacity={0.85} />
    ))}
  </>
);

export const SHIRTS: Record<string, ItemDrawing> = {
  "shirt.tee-white": teeWhite,
  "shirt.band-tee": bandTee,
  "shirt.western": western,
  "shirt.hoodie": hoodie,
  "shirt.dress-shirt": dressShirt,
  "shirt.sparkle": sparkle,
};

