import { Heart } from "lucide-react";
import type { CSSProperties } from "react";

type Spot = {
  /** Where the heart sits, as a share of the element it floats around. May go outside it (negative or over 100%). */
  x: string;
  y: string;
  size: number;
  /** Seconds before it starts, so the hearts do not move as one */
  delay: number;
  tilt: number;
  /** A text colour class */
  color: string;
};

/* On a light background */
const AROUND_BADGE: Spot[] = [
  { x: "-7%", y: "-62%", size: 22, delay: 0, tilt: -14, color: "text-rose-light" },
  { x: "52%", y: "-96%", size: 15, delay: 1.3, tilt: 8, color: "text-peach" },
  { x: "97%", y: "-58%", size: 18, delay: 0.7, tilt: 16, color: "text-rose" },
  { x: "108%", y: "46%", size: 26, delay: 2.1, tilt: -10, color: "text-rose-light" },
  { x: "-10%", y: "88%", size: 16, delay: 1.7, tilt: 12, color: "text-peach" },
  { x: "34%", y: "132%", size: 14, delay: 0.4, tilt: -6, color: "text-rose" },
];

/* On the plum bands */
const AROUND_TITLE: Spot[] = [
  { x: "-1%", y: "-30%", size: 21, delay: 0.5, tilt: -12, color: "text-rose-light" },
  { x: "58%", y: "-34%", size: 15, delay: 1.9, tilt: 10, color: "text-peach" },
  { x: "104%", y: "-14%", size: 24, delay: 0, tilt: 14, color: "text-rose-light" },
  { x: "108%", y: "78%", size: 16, delay: 1.1, tilt: -8, color: "text-peach-soft" },
];

const AROUND_COUNTDOWN: Spot[] = [
  { x: "-7%", y: "-6%", size: 20, delay: 1.4, tilt: -10, color: "text-peach" },
  { x: "46%", y: "112%", size: 15, delay: 0.2, tilt: 12, color: "text-rose-light" },
  { x: "101%", y: "-22%", size: 24, delay: 0.9, tilt: 14, color: "text-rose-light" },
  { x: "104%", y: "78%", size: 15, delay: 2.2, tilt: -12, color: "text-peach-soft" },
];

/**
 * A few hearts that float in place around the element they sit in, which has to be `position: relative`. They are
 * decoration only: they never take a click, no screen reader reads them, and they stand still for people who prefer so.
 */
function FloatingHearts({ spots }: { spots: Spot[] }) {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 z-0">
      {spots.map((spot, i) => (
        <Heart
          key={i}
          className={`heart-float absolute fill-current ${spot.color}`}
          style={
            {
              left: spot.x,
              top: spot.y,
              width: spot.size,
              height: spot.size,
              "--heart-delay": `${spot.delay}s`,
              "--heart-tilt": `${spot.tilt}deg`,
              "--heart-duration": `${3.8 + (i % 3) * 0.7}s`,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}

/* On the lilac stage of the status cards, around the figures that play */
const AROUND_STAGE: Spot[] = [
  { x: "3%", y: "4%", size: 18, delay: 0.3, tilt: -12, color: "text-rose-light" },
  { x: "88%", y: "0%", size: 24, delay: 1.2, tilt: 14, color: "text-rose" },
  { x: "-3%", y: "44%", size: 14, delay: 0.8, tilt: 10, color: "text-peach" },
  { x: "95%", y: "50%", size: 16, delay: 1.9, tilt: -8, color: "text-rose-light" },
  { x: "68%", y: "-6%", size: 13, delay: 2.4, tilt: 6, color: "text-peach" },
];

export { AROUND_BADGE, AROUND_COUNTDOWN, AROUND_STAGE, AROUND_TITLE, FloatingHearts };
