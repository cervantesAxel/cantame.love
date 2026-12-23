import { useState } from "react";
import { artworkAt } from "@/lib/artwork";
import { cn } from "@/lib/cn";
import { type CoverVariant, coverVariant } from "@/lib/cover";

const HEART = "M50 84C20 64 9 46 9 32 9 20 18 12 29 12c9 0 17 5 21 13 4-8 12-13 21-13 11 0 20 8 20 20 0 14-11 32-41 52Z";

const ILLUSTRATIONS: Record<CoverVariant, React.ReactNode> = {
  sunset: (
    <>
      <rect width="100" height="100" fill="#ee8e97" />
      <path d="M20 62a30 30 0 0 1 60 0Z" fill="#ffe3c2" />
      <rect x="22" y="68" width="56" height="3.2" rx="1.6" fill="#ffe3c2" />
      <rect x="30" y="75" width="40" height="3.2" rx="1.6" fill="#ffe3c2" opacity=".85" />
      <rect x="38" y="82" width="24" height="3.2" rx="1.6" fill="#ffe3c2" opacity=".7" />
    </>
  ),
  road: (
    <>
      <rect width="100" height="100" fill="#f8b98c" />
      <rect y="0" width="100" height="7" fill="#5a3a78" />
      <rect y="11" width="100" height="3" fill="#5a3a78" />
      <path d="M43 24h14l38 76H5Z" fill="#5a3a78" />
      <path d="M50 30v10M50 47v14M50 69v26" stroke="#f8b98c" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  cup: (
    <>
      <rect width="100" height="100" fill="#c08fc6" />
      <path d="M26 46h40v16a16 16 0 0 1-16 16h-8a16 16 0 0 1-16-16Z" fill="#fff6f5" />
      <path d="M66 50h5a7 7 0 0 1 0 14h-5" fill="none" stroke="#fff6f5" strokeWidth="4" />
      <ellipse cx="46" cy="82" rx="26" ry="4" fill="#fff6f5" opacity=".8" />
      <path d="M38 36c-4-5 4-8 0-13M50 36c-4-5 4-8 0-13" fill="none" stroke="#fff6f5" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  moon: (
    <>
      <rect width="100" height="100" fill="#33204a" />
      <circle cx="46" cy="52" r="26" fill="#c08fc6" />
      <circle cx="58" cy="44" r="24" fill="#33204a" />
      <path d="M74 26l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4Z" fill="#f8b98c" />
      <circle cx="30" cy="22" r="2" fill="#f8b98c" />
    </>
  ),
  heart: (
    <>
      <rect width="100" height="100" fill="#ffe6e6" />
      <path d={HEART} fill="#c2325a" transform="translate(10 12) scale(.8)" />
    </>
  ),
  target: (
    <>
      <rect width="100" height="100" fill="#f0708d" />
      {[44, 35, 26, 17, 8].map((radius, index) => (
        <circle key={radius} cx="50" cy="50" r={radius} fill={index % 2 === 0 ? "#c2325a" : "#ffe6e6"} />
      ))}
    </>
  ),
  arch: (
    <>
      <rect width="100" height="100" fill="#f0708d" />
      <path d="M28 100V52a22 22 0 0 1 44 0v48Z" fill="#33204a" />
    </>
  ),
};

type CoverArtProps = {
  /** Decides which illustration a song without a cover gets */
  seed: string;
  /** The real cover, when the music source has one */
  src?: string | null;
  /** Needed when the image is going to be drawn into a picture (the Instagram stories) */
  crossOrigin?: "anonymous";
  /** Pixels per side to ask the music source for: about twice what is drawn, for sharp screens */
  resolution?: number;
  className?: string;
};

/** Cover of a song: its real artwork, or one of the illustrations of the design when there is none */
function CoverArt({ seed, src, className, crossOrigin, resolution = 300 }: CoverArtProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <div className={cn("relative aspect-square shrink-0 overflow-hidden rounded-[14px] bg-blush", className)}>
      {showImage ? (
        <img
          src={src ? artworkAt(src, resolution) : undefined}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          crossOrigin={crossOrigin}
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        <svg viewBox="0 0 100 100" aria-hidden className="size-full" preserveAspectRatio="xMidYMid slice">
          {ILLUSTRATIONS[coverVariant(seed)]}
        </svg>
      )}
    </div>
  );
}

export { CoverArt, HEART };
