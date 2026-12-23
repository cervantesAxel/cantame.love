import { useMemo } from "react";
import { cn } from "@/lib/cn";
import { waveformBars } from "@/lib/waveform";

type WaveformProps = {
  /** Seed of the shape: a song always draws the same waveform */
  seed: string;
  bars?: number;
  /** How much has played, 0 to 1 */
  progress?: number;
  /** Colors of the part already played and of the rest */
  playedClassName?: string;
  restClassName?: string;
  className?: string;
};

function Waveform({
  seed,
  bars = 48,
  progress = 0,
  playedClassName = "bg-rose",
  restClassName = "bg-rose/25",
  className,
}: WaveformProps) {
  const heights = useMemo(() => waveformBars(seed, bars), [seed, bars]);
  const playedBars = Math.round(progress * bars);

  return (
    <div aria-hidden className={cn("flex h-8 items-center gap-[3px]", className)}>
      {heights.map((height, index) => (
        <span
          // The order of the bars never changes
          // eslint-disable-next-line react/no-array-index-key
          key={index}
          className={cn("w-[3px] flex-1 rounded-full", index < playedBars ? playedClassName : restClassName)}
          style={{ height: `${Math.round(height * 100)}%` }}
        />
      ))}
    </div>
  );
}

export { Waveform };
