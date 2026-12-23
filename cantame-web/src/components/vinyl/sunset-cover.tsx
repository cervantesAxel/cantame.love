import { useId } from "react";
import { cn } from "@/lib/cn";
import { HEART } from "./cover-art";

/** The cover of the brand: the sun with a heart setting over a plum sea. The year goes in the corner. */
function SunsetCover({ year, className }: { year?: string | number; className?: string }) {
  const id = useId();
  return (
    <div className={cn("relative aspect-square overflow-hidden rounded-[14px]", className)}>
      <svg viewBox="0 0 100 100" aria-hidden className="size-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c08fc6" />
            <stop offset="0.55" stopColor="#ee8e97" />
            <stop offset="1" stopColor="#f8b98c" />
          </linearGradient>
        </defs>
        <rect width="100" height="100" fill={`url(#${id}-sky)`} />
        <path d="M24 66a26 26 0 0 1 52 0Z" fill="#ffe3c2" />
        <path d={HEART} fill="#c2325a" transform="translate(39.5 45) scale(.21)" />
        <rect y="66" width="100" height="34" fill="#5a3a78" />
        <rect x="26" y="71" width="48" height="2.6" rx="1.3" fill="#f8b98c" />
        <rect x="34" y="77" width="32" height="2.6" rx="1.3" fill="#ee8e97" opacity=".85" />
        <rect x="41" y="83" width="18" height="2.6" rx="1.3" fill="#c08fc6" opacity=".8" />
      </svg>
      {year !== undefined && (
        <span className="absolute bottom-[6%] left-[7%] font-display text-[clamp(1rem,5vw,1.6rem)] font-extrabold italic text-white">
          {year}
        </span>
      )}
    </div>
  );
}

export { SunsetCover };
