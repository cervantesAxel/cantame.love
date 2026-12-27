import { EDGE, GOLD, GOLD_DARK, type ItemDrawing, LEATHER, MIST, PEACH_SOFT, ROSE, ROSE_LIGHT, VINYL } from "./parts";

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

const highTops: ItemDrawing = () => (
  <>
    {[100, 140].map((x) => (
      <g key={x}>
        {/* Up over the ankle, with laces and a rose patch on the side */}
        <path d={`M${x - 16} 262 L${x + 16} 262 L${x + 16} 276 Q${x + 27} 279 ${x + 26} 290 L${x - 26} 290 Q${x - 26} 279 ${x - 16} 276 Z`} fill="#ffffff" stroke={EDGE} strokeWidth={1.5} />
        <path d={`M${x - 11} 268 L${x + 11} 268 M${x - 11} 274 L${x + 11} 274`} stroke={ROSE} strokeWidth={2} strokeLinecap="round" />
        <circle cx={x + (x < 120 ? -10 : 10)} cy={282} r={5} fill={ROSE} />
        <rect x={x - 26} y={288} width={52} height={7} rx={3.5} fill={ROSE} />
      </g>
    ))}
  </>
);

const cowboyBoots: ItemDrawing = () => (
  <>
    {[100, 140].map((x) => {
      const toe = x < 120 ? -1 : 1;
      return (
        <g key={x}>
          {/* A tall shaft, a pointed toe and a slanted heel */}
          <path d={`M${x - 16} 256 L${x + 16} 256 L${x + 16} 276 Q${x + toe * 20} 278 ${x + toe * 32} 288 L${x - toe * 26} 290 Q${x - toe * 26} 278 ${x - 16} 276 Z`} fill="#b8793e" stroke={EDGE} strokeWidth={1.5} />
          <path d={`M${x - 12} 264 L${x} 272 L${x + 12} 264`} fill="none" stroke="#e8c58a" strokeWidth={2} strokeLinecap="round" />
          <rect x={x - toe * 26 - 8} y={288} width={20} height={8} rx={3} fill="#5a3418" />
        </g>
      );
    })}
  </>
);

const combat: ItemDrawing = () => (
  <>
    {[100, 140].map((x) => (
      <g key={x}>
        <path d={`M${x - 17} 262 L${x + 17} 262 L${x + 17} 276 Q${x + 28} 278 ${x + 27} 290 L${x - 27} 290 Q${x - 27} 278 ${x - 17} 276 Z`} fill="#2a2038" stroke={EDGE} strokeWidth={1.5} />
        {[266, 272, 278].map((y) => (
          <path key={y} d={`M${x - 10} ${y} L${x + 10} ${y}`} stroke="#ffffff" strokeWidth={1.8} strokeLinecap="round" opacity={0.8} />
        ))}
        {/* A thick lugged sole */}
        <rect x={x - 28} y={287} width={56} height={9} rx={4} fill="#000000" />
      </g>
    ))}
  </>
);

const glitter: ItemDrawing = () => (
  <>
    {[100, 140].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={283} rx={24} ry={13} fill="#c08fc6" stroke={EDGE} strokeWidth={1.5} />
        {[-10, 0, 9].map((dx, i) => (
          <circle key={dx} cx={x + dx} cy={279 + (i % 2) * 5} r={2.4} fill="#ffffff" opacity={0.9} />
        ))}
        <rect x={x - 24} y={290} width={48} height={5} rx={2.5} fill={ROSE_LIGHT} />
      </g>
    ))}
  </>
);

const loafers: ItemDrawing = () => (
  <>
    {[100, 140].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={283} rx={24} ry={13} fill="#7a4a2a" stroke={EDGE} strokeWidth={1.5} />
        {/* The strap across the foot, with its small gold bar */}
        <rect x={x - 12} y={274} width={24} height={8} rx={3} fill="#5a3418" />
        <rect x={x - 4} y={275} width={8} height={6} rx={1.5} fill={GOLD} stroke={GOLD_DARK} />
        <rect x={x - 24} y={290} width={48} height={5} rx={2.5} fill="#3a2010" />
      </g>
    ))}
  </>
);

export const SHOES: Record<string, ItemDrawing> = {
  "shoes.sneakers": sneakers,
  "shoes.boots": boots,
  "shoes.dress": dress,
  "shoes.platform": platform,
  "shoes.high-tops": highTops,
  "shoes.cowboy-boots": cowboyBoots,
  "shoes.combat": combat,
  "shoes.glitter": glitter,
  "shoes.loafers": loafers,
};
