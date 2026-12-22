import { cn } from "@/lib/cn";

type Piece = { left: string; top: string; size: number; delay: string; rotate: number; shape: "triangle" | "heart" | "dot"; tone: string };

// Fixed on purpose: random pieces would jump around on every render
const PIECES: Piece[] = [
  { left: "6%", top: "14%", size: 10, delay: "-2s", rotate: 20, shape: "triangle", tone: "bg-rose-300/70" },
  { left: "14%", top: "62%", size: 8, delay: "-5s", rotate: 70, shape: "dot", tone: "bg-lilac/50" },
  { left: "23%", top: "34%", size: 14, delay: "-1s", rotate: 0, shape: "heart", tone: "text-rose-300/70" },
  { left: "31%", top: "82%", size: 9, delay: "-7s", rotate: 110, shape: "triangle", tone: "bg-rose-300/60" },
  { left: "42%", top: "9%", size: 8, delay: "-3s", rotate: 40, shape: "dot", tone: "bg-peach/60" },
  { left: "51%", top: "48%", size: 12, delay: "-6s", rotate: 0, shape: "heart", tone: "text-blush-300" },
  { left: "63%", top: "90%", size: 10, delay: "-4s", rotate: 200, shape: "triangle", tone: "bg-lilac/40" },
  { left: "71%", top: "18%", size: 9, delay: "-8s", rotate: 150, shape: "triangle", tone: "bg-rose-300/70" },
  { left: "79%", top: "58%", size: 8, delay: "-2s", rotate: 0, shape: "dot", tone: "bg-rose-300/60" },
  { left: "88%", top: "30%", size: 13, delay: "-5s", rotate: 0, shape: "heart", tone: "text-rose-300/60" },
  { left: "94%", top: "76%", size: 10, delay: "-1s", rotate: 60, shape: "triangle", tone: "bg-lilac/40" },
  { left: "3%", top: "88%", size: 9, delay: "-6s", rotate: 90, shape: "triangle", tone: "bg-peach/50" },
];

function Confetti({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none fixed inset-0 z-0 overflow-hidden", className)}>
      {PIECES.map((piece) => (
        <span
          key={`${piece.left}-${piece.top}`}
          className="absolute animate-drift"
          style={{
            left: piece.left,
            top: piece.top,
            width: piece.size,
            height: piece.size,
            animationDelay: piece.delay,
            ["--r" as string]: `${piece.rotate}deg`,
          }}
        >
          {piece.shape === "heart" ? (
            <svg viewBox="0 0 24 24" className={cn("size-full fill-current", piece.tone)}>
              <path d="M12 21s-8-4.9-8-10.6A4.6 4.6 0 0 1 12 8a4.6 4.6 0 0 1 8 2.4C20 16.1 12 21 12 21Z" />
            </svg>
          ) : (
            <span
              className={cn("block size-full", piece.tone, piece.shape === "dot" && "rounded-full")}
              style={piece.shape === "triangle" ? { clipPath: "polygon(50% 0, 100% 100%, 0 100%)" } : undefined}
            />
          )}
        </span>
      ))}
    </div>
  );
}

export { Confetti };
