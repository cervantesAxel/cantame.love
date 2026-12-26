import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import useUpdatePreferences from "@/hooks/mutations/use-update-preferences";
import usePreferences from "@/hooks/queries/use-preferences";
import { describeError } from "@/lib/error-message";

const SAVED_TOAST_MS = 1000;

/** The email that says songs arrived. It belongs to the account, not to this mariachi, and the email promises it is here. */
function NotifyPreference() {
  const { t } = useTranslation();
  const preferences = usePreferences();
  const update = useUpdatePreferences();

  return (
    <section id="avisos" className="space-y-3 rounded-[28px] bg-paper p-5 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="notify-title" className="font-display text-2xl font-bold text-ink">
            {t("mariachi.builder.notify.title")}
          </h2>
          <p id="notify-text" className="mt-1 text-[0.92rem] text-ink-soft">
            {t("mariachi.builder.notify.text")}
          </p>
        </div>
        {preferences.isPending ? (
          <Skeleton className="mt-1 h-7 w-12 shrink-0 rounded-full" />
        ) : (
          !preferences.isError && (
            <Switch
              checked={preferences.data.notifyPortraitSongs}
              disabled={update.isPending}
              aria-labelledby="notify-title"
              aria-describedby="notify-text"
              onCheckedChange={(checked) =>
                update.mutate(
                  { notifyPortraitSongs: checked },
                  {
                    onSuccess: () => toast.success(t(checked ? "mariachi.builder.notify.on" : "mariachi.builder.notify.off"), { duration: SAVED_TOAST_MS }),
                    onError: (error) => toast.error(describeError(error, t)),
                  },
                )
              }
            />
          )
        )}
      </div>
      {preferences.isError && (
        <p role="alert" className="rounded-2xl bg-blush px-4 py-3 text-sm text-rose">
          {describeError(preferences.error, t)}{" "}
          <button type="button" className="font-semibold underline" onClick={() => void preferences.refetch()}>
            {t("common.retry")}
          </button>
        </p>
      )}
    </section>
  );
}

export { NotifyPreference };
