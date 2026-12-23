import { Hourglass } from "lucide-react";
import useNow from "@/hooks/use-now";
import { formatCountdown } from "@/lib/time";

/** Time left until `target`, with a short label above it */
function Countdown({ target, label }: { target: string; label: string }) {
  const now = useNow();
  return (
    <div className="inline-flex items-center gap-4 rounded-3xl bg-white px-6 py-4 shadow-soft">
      <span className="flex size-11 items-center justify-center rounded-2xl bg-blush text-rose">
        <Hourglass className="size-5" />
      </span>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose">{label}</p>
        <p className="font-display text-3xl font-bold text-ink tabular-nums">{formatCountdown(Date.parse(target) - now)}</p>
      </div>
    </div>
  );
}

export { Countdown };
