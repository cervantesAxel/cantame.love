import { useTranslation } from "react-i18next";
import { cn } from "@/lib/cn";
import { OWN_SONGS_LIMIT } from "@/lib/mariachi";

/** The five bars of the own songs: filled as the person picks them */
function OwnProgress({ count, className }: { count: number; className?: string }) {
  const { t } = useTranslation();
  return (
    <div
      role="progressbar"
      aria-label={t("mariachi.list.progress.own")}
      aria-valuemin={0}
      aria-valuemax={OWN_SONGS_LIMIT}
      aria-valuenow={Math.min(count, OWN_SONGS_LIMIT)}
      className={cn("mt-2 flex gap-1.5", className)}
    >
      {Array.from({ length: OWN_SONGS_LIMIT }, (_, index) => (
        <span key={index} className={cn("h-1.5 w-7 rounded-full", index < count ? "bg-rose" : "bg-plum/15")} />
      ))}
    </div>
  );
}

export { OwnProgress };
