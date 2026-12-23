import { Pause, Play } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Spinner } from "@/components/ui/spinner";
import type { AudioStatus } from "@/hooks/use-audio-preview";
import { cn } from "@/lib/cn";

type PlayButtonProps = {
  status: AudioStatus;
  onToggle: () => void;
  label: string;
  /** rose on light backgrounds, peach on plum ones */
  tone?: "rose" | "peach" | "soft";
  className?: string;
};

const TONES = {
  rose: "bg-rose text-white hover:bg-[#a82a4d]",
  peach: "bg-peach text-plum hover:bg-peach-soft",
  soft: "bg-blush text-rose hover:bg-peach-soft",
} as const;

function PlayButton({ status, onToggle, label, tone = "rose", className }: PlayButtonProps) {
  const { t } = useTranslation();
  const playing = status === "playing";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={playing}
      aria-label={playing ? t("song.pause", { title: label }) : t("song.play", { title: label })}
      className={cn(
        "relative inline-flex size-11 shrink-0 items-center justify-center rounded-full outline-none transition hover:scale-105 focus-visible:ring-4 focus-visible:ring-rose/40 motion-reduce:transition-none",
        TONES[tone],
        playing && "animate-pulse-ring",
        status === "error" && "opacity-60",
        className,
      )}
    >
      {status === "loading" ? <Spinner /> : playing ? <Pause className="size-4 fill-current" /> : <Play className="size-4 translate-x-px fill-current" />}
    </button>
  );
}

export { PlayButton };
