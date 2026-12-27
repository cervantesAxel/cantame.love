import { Sparkles } from "lucide-react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import useSealPortrait from "@/hooks/mutations/portrait/use-seal-portrait";
import { describeError } from "@/lib/error-message";
import { MIN_OWN_SONGS } from "@/lib/mariachi";
import { ConfirmDialog } from "./confirm-dialog";

/**
 * Creating the mariachi is the step that cannot be undone: the songs are sealed and the look they make is frozen. So the
 * button waits for the first song, says why while it waits, and asks once before it does it.
 */
function SealPortrait({ slug, songCount }: { slug: string; songCount: number }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const seal = useSealPortrait(slug);
  const hintId = useId();
  const waiting = songCount < MIN_OWN_SONGS;

  function confirm() {
    seal.mutate(undefined, {
      onSuccess: () => {
        setOpen(false);
        toast.success(t("mariachi.draft.seal.done"));
      },
      onError: (error) => {
        setOpen(false);
        toast.error(describeError(error, t));
      },
    });
  }

  return (
    <div className="sm:max-w-sm">
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        trigger={
          <Button size="lg" className="w-full" disabled={waiting} aria-describedby={hintId}>
            <Sparkles />
            {t("mariachi.draft.seal.button")}
          </Button>
        }
        title={t("mariachi.draft.seal.confirmTitle")}
        text={t("mariachi.draft.seal.confirmText")}
        confirmLabel={t("mariachi.draft.seal.confirm")}
        cancelLabel={t("mariachi.draft.seal.cancel")}
        pending={seal.isPending}
        onConfirm={confirm}
      />
      <p id={hintId} className="mt-2 text-[0.92rem] text-ink-soft">
        {t(waiting ? "mariachi.draft.seal.needSong" : "mariachi.draft.seal.hint")}
      </p>
    </div>
  );
}

export { SealPortrait };
