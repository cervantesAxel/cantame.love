import { EyeOff } from "lucide-react";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { PlayButton } from "@/components/song/play-button";
import { SongArt } from "@/components/song/song-art";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import useSongPreview from "@/hooks/use-song-preview";
import { cn } from "@/lib/cn";
import { describeError } from "@/lib/error-message";
import type { Dedication } from "@/types/dedication";
import { toast } from "sonner";

type DedicationCardProps = {
  dedication: Dedication;
  /** Only the owner of the serenade gets the visibility switch */
  onVisibilityChange?: (visible: boolean) => void;
  visibilityPending?: boolean;
};

function DedicationCard({ dedication, onVisibilityChange, visibilityPending = false }: DedicationCardProps) {
  const { t } = useTranslation();
  const { song } = dedication;
  const preview = useSongPreview({ externalId: song.externalId });
  const hidden = dedication.status === "HIDDEN";

  // The hook reports failures through its state; surface each one once, as a message
  useEffect(() => {
    if (preview.status === "error" && preview.error) {
      toast.error(describeError(preview.error, t), { id: `preview-${song.externalId}` });
    }
  }, [preview.status, preview.error, song.externalId, t]);

  return (
    <li className={cn("rounded-[1.75rem] bg-white p-5 shadow-soft transition", hidden && "opacity-60")}>
      <div className="flex items-center gap-4">
        <SongArt seed={song.externalId} src={song.thumbnailUrl} className="size-16" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-lg font-bold text-ink-900">{song.title}</p>
          <p className="truncate text-sm text-ink-500">{song.artist}</p>
        </div>
        <PlayButton status={preview.status} onToggle={() => void preview.toggle()} label={song.title} className="bg-blush-100" />
      </div>

      {dedication.message && (
        <blockquote className="mt-4 border-l-4 border-rose-300 pl-4 font-display text-lg leading-relaxed text-ink-800 italic">
          “{dedication.message}”
        </blockquote>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-ink-500">
          {dedication.fromName ? t("dedication.from", { name: dedication.fromName }) : t("dedication.fromAnonymous")}
        </p>

        {onVisibilityChange && (
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink-600">
            {hidden && (
              <Badge variant="muted">
                <EyeOff className="size-3" />
                {t("dedication.hidden")}
              </Badge>
            )}
            <span>{t("dedication.visible")}</span>
            <Switch
              checked={!hidden}
              disabled={visibilityPending}
              onCheckedChange={onVisibilityChange}
              aria-label={t("dedication.visibleToggle", { title: song.title })}
            />
          </label>
        )}
      </div>
    </li>
  );
}

export { DedicationCard };
