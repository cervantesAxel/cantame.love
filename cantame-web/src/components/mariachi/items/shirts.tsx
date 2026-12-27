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

const flannel: ItemDrawing = () => (
  <>
    <defs>
      <pattern id="mariachi-flannel" width={14} height={14} patternUnits="userSpaceOnUse">
        <rect width={14} height={14} fill="#a8324d" />
        <rect width={14} height={4} y={5} fill={INK} opacity={0.55} />
        <rect width={4} height={14} x={5} fill={INK} opacity={0.55} />
      </pattern>
    </defs>
    <Arms fill="url(#mariachi-flannel)" />
    <Torso fill="url(#mariachi-flannel)" />
    {/* The placket and a chest pocket */}
    <path d="M120 144 L120 226" stroke={INK} strokeWidth={2} opacity={0.5} />
    <rect x={88} y={170} width={20} height={18} rx={3} fill="none" stroke={INK} strokeWidth={1.5} opacity={0.5} />
  </>
);

const guayabera: ItemDrawing = () => (
  <>
    <Arms fill="#f3ead2" />
    <Torso fill="#f3ead2" />
    {/* Two pleats down each side of the front and four pockets, as a guayabera has */}
    <path d="M104 148 L104 226 M110 148 L110 226 M130 148 L130 226 M136 148 L136 226" stroke="#d8c9a0" strokeWidth={1.5} />
    <path d="M98 142 L120 162 L142 142" fill="none" stroke="#d8c9a0" strokeWidth={2} strokeLinecap="round" />
    {[
      [86, 172],
      [138, 172],
      [86, 198],
      [138, 198],
    ].map(([x, y]) => (
      <rect key={`${x}-${y}`} x={x} y={y} width={16} height={16} rx={3} fill="none" stroke="#d8c9a0" strokeWidth={1.5} />
    ))}
  </>
);

const jersey: ItemDrawing = () => (
  <>
    <Arms fill="#3a8f7b" />
    <Torso fill="#3a8f7b" />
    {/* A sports jersey: white bands across the chest and around a V neck */}
    <path d="M78 176 L162 176 M78 188 L162 188" stroke="#ffffff" strokeWidth={5} opacity={0.9} />
    <path d="M100 142 L120 166 L140 142" fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" />
    <rect x={52} y={160} width={28} height={7} fill="#ffffff" opacity={0.85} transform="rotate(8 66 150)" />
    <rect x={160} y={160} width={28} height={7} fill="#ffffff" opacity={0.85} transform="rotate(-8 174 150)" />
  </>
);

const neonTee: ItemDrawing = () => (
  <>
    <Arms fill={INK} />
    <Torso fill={INK} />
    {/* Light that glows in the dark: two diagonal stripes and a few dots */}
    <path d="M84 206 L132 150 M104 218 L152 162" stroke="#5ef0e0" strokeWidth={5} strokeLinecap="round" />
    <path d="M118 222 L156 184" stroke={ROSE_LIGHT} strokeWidth={4} strokeLinecap="round" />
    <circle cx={94} cy={168} r={3} fill={ROSE_LIGHT} />
    <circle cx={146} cy={206} r={3} fill="#5ef0e0" />
  </>
);

const turtleneck: ItemDrawing = () => (
  <>
    <Arms fill="#7a2a45" />
    <Torso fill="#7a2a45" />
    {/* The rolled neck, and a fine rib down the front */}
    <ellipse cx={120} cy={146} rx={30} ry={12} fill="#5f1f36" stroke={EDGE} strokeWidth={1.5} />
    <path d="M96 170 L96 226 M108 170 L108 226 M120 170 L120 226 M132 170 L132 226 M144 170 L144 226" stroke="#5f1f36" strokeWidth={1.5} opacity={0.6} />
  </>
);

const heartTee: ItemDrawing = () => (
  <>
    <Arms fill={PEACH_SOFT} />
    <Torso fill={PEACH_SOFT} />
    <path d="M120 208 C96 192 100 168 114 168 C120 168 120 174 120 177 C120 174 120 168 126 168 C140 168 144 192 120 208 Z" fill={ROSE} />
  </>
);

export const SHIRTS: Record<string, ItemDrawing> = {
  "shirt.tee-white": teeWhite,
  "shirt.band-tee": bandTee,
  "shirt.western": western,
  "shirt.hoodie": hoodie,
  "shirt.dress-shirt": dressShirt,
  "shirt.sparkle": sparkle,
  "shirt.flannel": flannel,
  "shirt.guayabera": guayabera,
  "shirt.jersey": jersey,
  "shirt.neon-tee": neonTee,
  "shirt.turtleneck": turtleneck,
  "shirt.heart-tee": heartTee,
};

