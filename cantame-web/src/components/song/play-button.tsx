import { Pause, Play } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Spinner } from "@/components/ui/spinner";
import type { AudioStatus } from "@/hooks/use-audio-preview";
import { cn } from "@/lib/cn";

type PlayButtonProps = {
  status: AudioStatus;
  onToggle: () => void;
  label: string;
  className?: string;
};

function PlayButton({ status, onToggle, label, className }: PlayButtonProps) {
  const { t } = useTranslation();
  const playing = status === "playing";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={playing}
      aria-label={playing ? t("song.pause", { title: label }) : t("song.play", { title: label })}
      className={cn(
        "relative inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-rose-600 shadow-soft outline-none transition hover:scale-105 focus-visible:ring-4 focus-visible:ring-rose-400/40",
        playing && "animate-pulse-ring bg-rose-600 text-white",
        status === "error" && "text-ink-400",
        className,
      )}
    >
      {status === "loading" ? <Spinner /> : playing ? <Pause className="size-4 fill-current" /> : <Play className="size-4 translate-x-px fill-current" />}
    </button>
  );
}

export { PlayButton };
