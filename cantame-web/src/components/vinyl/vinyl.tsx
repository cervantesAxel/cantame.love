import { useId } from "react";
import { artworkAt } from "@/lib/artwork";
import { cn } from "@/lib/cn";
import { HEART } from "./cover-art";

type Variant = "dark" | "sunset";

const GROOVES = Array.from({ length: 11 }, (_, index) => 93 - index * 5);

/** The drawing of a record, centered on 0,0 with a radius of 100. Shared by every place that shows one. */
/** The label cells for n covers inside the circle of radius LABEL: halves, a half and two quarters, or quarters */
const LABEL = 33;
function labelCells(n: number): { x: number; y: number; w: number; h: number }[] {
  const d = LABEL * 2;
  const half = LABEL;
  if (n <= 1) return [{ x: -LABEL, y: -LABEL, w: d, h: d }];
  if (n === 2) return [{ x: -LABEL, y: -LABEL, w: half, h: d }, { x: 0, y: -LABEL, w: half, h: d }];
  if (n === 3) {
    return [
      { x: -LABEL, y: -LABEL, w: half, h: d },
      { x: 0, y: -LABEL, w: half, h: half },
      { x: 0, y: 0, w: half, h: half },
    ];
  }
  return [
    { x: -LABEL, y: -LABEL, w: half, h: half },
    { x: 0, y: -LABEL, w: half, h: half },
    { x: -LABEL, y: 0, w: half, h: half },
    { x: 0, y: 0, w: half, h: half },
  ];
}

function VinylFace({ variant, covers = [], ring }: { variant: Variant; covers?: string[]; ring?: string }) {
  const id = useId();
  const sunset = variant === "sunset";

  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="-100" x2="0" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#c08fc6" />
          <stop offset="0.5" stopColor="#ee8e97" />
          <stop offset="1" stopColor="#f8b98c" />
        </linearGradient>
        <path id={`${id}-ring`} d="M0 -29a29 29 0 1 1 0 58a29 29 0 1 1 0 -58" />
        <path id={`${id}-band`} d="M0 -35.4a35.4 35.4 0 1 1 0 70.8a35.4 35.4 0 1 1 0 -70.8" />
        <clipPath id={`${id}-label`}>
          <circle r={LABEL} />
        </clipPath>
      </defs>

      <circle r="100" fill={sunset ? `url(#${id}-sky)` : "#1e1230"} />
      {GROOVES.map((radius) => (
        <circle
          key={radius}
          r={radius}
          fill="none"
          stroke={sunset ? "#5a3a78" : "#ffffff"}
          strokeOpacity={sunset ? 0.22 : 0.07}
          strokeWidth="1"
        />
      ))}
      {/* The shine: two opposite wedges of light, like a record under a lamp */}
      <path d="M0 0L-62 -78A100 100 0 0 1 -18 -98Z" fill="#fff" opacity={sunset ? 0.2 : 0.08} />
      <path d="M0 0L62 78A100 100 0 0 1 18 98Z" fill="#fff" opacity={sunset ? 0.12 : 0.05} />

      {sunset ? (
        <>
          <circle r="38" fill="#33204a" />
          <text fontSize="5.6" fill="#e3d3ea" fontFamily="DM Sans Variable, sans-serif" fontWeight="600">
            <textPath href={`#${id}-ring`} textLength="174" lengthAdjust="spacing">
              Tu música, tu mensaje. Tu música, tu mensaje.
            </textPath>
          </text>
          <path d={HEART} fill="#f0708d" transform="translate(-14 -14) scale(.28)" />
        </>
      ) : (
        <>
          {ring && (
            // The words repeat around the label so that the circle is always full, whatever the text
            <text fontSize="6.2" fill="#e3d3ea" fillOpacity="0.8" fontFamily="DM Sans Variable, sans-serif" fontWeight="600">
              <textPath href={`#${id}-band`} textLength="220" lengthAdjust="spacing">
                {`${ring}  ·  ${ring}  ·  `}
              </textPath>
            </text>
          )}
          <circle r={LABEL} fill="#f0708d" />
          {covers.length > 0 && (
            <g clipPath={`url(#${id}-label)`}>
              {labelCells(Math.min(covers.length, 4)).map((cell, index) => (
                <image
                  key={index}
                  href={artworkAt(covers[index]!, 200)}
                  x={cell.x}
                  y={cell.y}
                  width={cell.w}
                  height={cell.h}
                  preserveAspectRatio="xMidYMid slice"
                />
              ))}
              {covers.length > 1 && (
                <path d={`M0 -${LABEL}V${LABEL}${covers.length >= 3 ? `M0 0H${LABEL}` : ""}${covers.length >= 4 ? `M-${LABEL} 0H0` : ""}`} stroke="#fff6f5" strokeOpacity=".85" strokeWidth="0.7" fill="none" />
              )}
            </g>
          )}
          <circle r={LABEL} fill="none" stroke="#fff6f5" strokeOpacity=".5" strokeWidth="0.8" />
          <circle r="4.6" fill="#fff6f5" />
          <circle r="1.6" fill="#33204a" />
        </>
      )}
    </>
  );
}

type VinylProps = {
  /** dark: the record of a dedication. sunset: the big one of the landing, in the colors of the sky */
  variant?: Variant;
  /** Turns while a song plays. It stays still when the person asked the system to reduce motion. */
  spinning?: boolean;
  /** Song covers for the label of a dark record: up to four, as halves or quarters of the circle */
  covers?: string[];
  /** Words that go around the label of a dark record, like "7 canciones · 2026" */
  ring?: string;
  className?: string;
};

/** A vinyl record. Decorative: whatever it stands for is said in text next to it. */
function Vinyl({ variant = "dark", spinning = false, covers, ring, className }: VinylProps) {
  return (
    <svg
      viewBox="-100 -100 200 200"
      aria-hidden
      className={cn("block aspect-square", spinning && "animate-spin-record motion-reduce:animate-none", className)}
    >
      <VinylFace variant={variant} covers={covers} ring={ring} />
    </svg>
  );
}

export { Vinyl, VinylFace };
