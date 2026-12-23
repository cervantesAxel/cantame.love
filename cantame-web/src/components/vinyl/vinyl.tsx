import { useId } from "react";
import { cn } from "@/lib/cn";
import { HEART } from "./cover-art";

type Variant = "dark" | "sunset";

const GROOVES = Array.from({ length: 11 }, (_, index) => 93 - index * 5);

/** The drawing of a record, centered on 0,0 with a radius of 100. Shared by every place that shows one. */
function VinylFace({ variant }: { variant: Variant }) {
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
          <circle r="33" fill="#f0708d" />
          <circle r="4" fill="#fff6f5" />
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
  className?: string;
};

/** A vinyl record. Decorative: whatever it stands for is said in text next to it. */
function Vinyl({ variant = "dark", spinning = false, className }: VinylProps) {
  return (
    <svg
      viewBox="-100 -100 200 200"
      aria-hidden
      className={cn("block aspect-square", spinning && "animate-spin-record motion-reduce:animate-none", className)}
    >
      <VinylFace variant={variant} />
    </svg>
  );
}

export { Vinyl, VinylFace };
