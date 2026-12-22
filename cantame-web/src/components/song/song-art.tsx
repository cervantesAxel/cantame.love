import { Music2 } from "lucide-react";
import { cn } from "@/lib/cn";

// The lilac-to-peach-to-plum look of the album art on corazonmio.love, in a few variations
const GRADIENTS = [
  "from-lilac via-peach to-plum",
  "from-rose-300 via-lilac to-plum",
  "from-peach via-rose-400 to-plum",
  "from-lilac via-rose-300 to-ink-800",
  "from-blush-300 via-peach to-rose-600",
];

function hash(value: string): number {
  let result = 0;
  for (const char of value) result = (result * 31 + char.charCodeAt(0)) >>> 0;
  return result;
}

/** Cover of a song; without an image it shows a gradient that is always the same for the same song */
function SongArt({ seed, src, className }: { seed: string; src?: string | null; className?: string }) {
  const gradient = GRADIENTS[hash(seed) % GRADIENTS.length];
  return (
    <div className={cn("relative size-14 shrink-0 overflow-hidden rounded-2xl bg-linear-to-br", gradient, className)}>
      {src ? (
        <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" className="size-full object-cover" />
      ) : (
        <Music2 aria-hidden className="absolute inset-0 m-auto size-1/3 text-white/80" />
      )}
    </div>
  );
}

export { SongArt };
