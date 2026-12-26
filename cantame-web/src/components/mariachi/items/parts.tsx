import type { ReactNode } from "react";

/*
 * The figure is drawn in a 240 x 320 box (plus 20 of room above for tall hats), like a vinyl toy: a huge square head,
 * a small body, stubby limbs and no mouth. Every item is drawn in these coordinates, so any item fits any figure.
 * The measurements here are the ones that items share; change one and the clothes that follow it move together.
 */

export type ItemDrawing = (props: { skin: string }) => ReactNode;

export const INK = "#241a33";
export const VINYL = "#1e1230";
export const PLUM = "#33204a";
export const PLUM_MID = "#5a3a78";
export const ROSE = "#c2325a";
export const ROSE_LIGHT = "#f0708d";
export const PEACH = "#f8b98c";
export const PEACH_SOFT = "#ffd0ba";
export const PAPER = "#fff6f5";
export const MIST = "#e3d3ea";
export const GOLD = "#e8b84a";
export const GOLD_DARK = "#b98a22";
export const LEATHER = "#7a4a2a";

/* A fine line that gives edges some definition without turning the toy into a drawing */
export const EDGE = "rgb(36 26 51 / 0.16)";

export function Torso({ fill, edge = EDGE }: { fill: string; edge?: string }) {
  return <rect x={78} y={140} width={84} height={88} rx={28} fill={fill} stroke={edge} strokeWidth={1.5} />;
}

/** Long sleeves down to the wrist; the hands are skin and belong to the base figure */
export function Arms({ fill, edge = EDGE }: { fill: string; edge?: string }) {
  return (
    <>
      <rect x={52} y={150} width={28} height={64} rx={14} fill={fill} stroke={edge} strokeWidth={1.5} transform="rotate(8 66 150)" />
      <rect x={160} y={150} width={28} height={64} rx={14} fill={fill} stroke={edge} strokeWidth={1.5} transform="rotate(-8 174 150)" />
    </>
  );
}

/** The two halves of an open jacket over the shirt, and the sleeves that go with them */
export function JacketPanels({
  fill,
  gap = 12,
  edge = EDGE,
  children,
}: {
  fill: string;
  /** Half of the opening in the middle, where the shirt shows */
  gap?: number;
  edge?: string;
  children?: ReactNode;
}) {
  const left = `M78 154 Q78 138 106 140 L${120 - gap} 142 L${120 - gap + 2} 230 L84 230 Q72 200 78 154 Z`;
  const right = `M162 154 Q162 138 134 140 L${120 + gap} 142 L${120 + gap - 2} 230 L156 230 Q168 200 162 154 Z`;
  return (
    <>
      <Arms fill={fill} edge={edge} />
      <path d={left} fill={fill} stroke={edge} strokeWidth={1.5} />
      <path d={right} fill={fill} stroke={edge} strokeWidth={1.5} />
      {children}
    </>
  );
}
