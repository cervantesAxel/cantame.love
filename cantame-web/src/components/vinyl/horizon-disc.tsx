import { useId } from "react";
import { VinylFace } from "./vinyl";

/** Share of the drawing that hangs below the horizon, where the reflections are */
export const HORIZON_OVERHANG = 90 / 380;

const REFLECTIONS = [
  { y: 296, width: 340, color: "#f8b98c", opacity: 0.95 },
  { y: 310, width: 280, color: "#ee8e97", opacity: 0.85 },
  { y: 324, width: 210, color: "#c08fc6", opacity: 0.7 },
  { y: 338, width: 140, color: "#c08fc6", opacity: 0.5 },
  { y: 352, width: 80, color: "#c08fc6", opacity: 0.3 },
];

/**
 * The cover of the landing: the record is also the sun setting. Above the horizon it is the disc; below,
 * the sea has horizontal reflections. The drawing is meant to straddle the edge of a plum band, so push it
 * down by HORIZON_OVERHANG of its own height.
 */
function HorizonDisc({ className }: { className?: string }) {
  const clip = `${useId()}-sky`;
  return (
    <svg viewBox="0 0 520 380" aria-hidden className={className}>
      <defs>
        <clipPath id={clip}>
          <rect x="0" y="0" width="520" height="292" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <svg x="70" y="4" width="380" height="380" viewBox="-100 -100 200 200">
          <VinylFace variant="sunset" />
        </svg>
      </g>
      {REFLECTIONS.map((line) => (
        <rect key={line.y} x={260 - line.width / 2} y={line.y} width={line.width} height="4" rx="2" fill={line.color} opacity={line.opacity} />
      ))}
    </svg>
  );
}

export { HorizonDisc };
