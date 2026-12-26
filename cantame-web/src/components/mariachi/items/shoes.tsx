import { EDGE, type ItemDrawing, LEATHER, MIST, PEACH_SOFT, ROSE, ROSE_LIGHT, VINYL } from "./parts";

const sneakers: ItemDrawing = () => (
  <>
    {[100, 140].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={283} rx={24} ry={13} fill="#ffffff" stroke={EDGE} strokeWidth={1.5} />
        <path d={`M${x - 24} 288 Q${x} 297 ${x + 24} 288 L${x + 23} 292 Q${x} 300 ${x - 23} 292 Z`} fill={ROSE} />
        <ellipse cx={x + (x < 120 ? -10 : 10)} cy={279} rx={9} ry={6} fill={MIST} />
      </g>
    ))}
  </>
);

const boots: ItemDrawing = () => (
  <>
    {[100, 140].map((x) => (
      <g key={x}>
        <path
          d={`M${x - 17} 262 L${x + 17} 262 L${x + 17} 276 Q${x + 28} 278 ${x + 27} 290 L${x - 27} 290 Q${x - 27} 278 ${x - 17} 276 Z`}
          fill={LEATHER}
          stroke={EDGE}
          strokeWidth={1.5}
        />
        <rect x={x - 27} y={288} width={54} height={7} rx={3.5} fill="#4a2c18" />
        <path d={`M${x - 14} 270 L${x + 14} 270`} stroke="#9c6238" strokeWidth={2} strokeLinecap="round" />
      </g>
    ))}
  </>
);

const dress: ItemDrawing = () => (
  <>
    {[100, 140].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={283} rx={24} ry={13} fill={VINYL} />
        <ellipse cx={x + (x < 120 ? -8 : 8)} cy={278} rx={10} ry={4} fill="#ffffff" opacity={0.35} />
        <rect x={x - 24} y={290} width={48} height={5} rx={2.5} fill="#000000" opacity={0.5} />
      </g>
    ))}
  </>
);

const platform: ItemDrawing = () => (
  <>
    {[100, 140].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={278} rx={23} ry={12} fill={ROSE_LIGHT} stroke={EDGE} strokeWidth={1.5} />
        {/* A thick sole: the shoe stands a little taller than the rest */}
        <path d={`M${x - 25} 280 Q${x} 290 ${x + 25} 280 L${x + 25} 292 Q${x} 300 ${x - 25} 292 Z`} fill={PEACH_SOFT} stroke={EDGE} strokeWidth={1.5} />
      </g>
    ))}
  </>
);

export const SHOES: Record<string, ItemDrawing> = {
  "shoes.sneakers": sneakers,
  "shoes.boots": boots,
  "shoes.dress": dress,
  "shoes.platform": platform,
};
