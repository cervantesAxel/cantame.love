import { useNavigate } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import useDiscardPortrait from "@/hooks/mutations/portrait/use-discard-portrait";
import { describeError } from "@/lib/error-message";
import { ConfirmDialog } from "./confirm-dialog";

/** Throws away a draft. It is the quiet way out of the creation screen, and a draft left behind would keep the only place a person has. */
function DiscardPortrait({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const discard = useDiscardPortrait(slug);

  function confirm() {
    discard.mutate(undefined, {
      onSuccess: () => {
        setOpen(false);
        toast.success(t("mariachi.draft.discard.done"));
        void navigate({ to: "/mariachi" });
      },
      onError: (error) => {
        setOpen(false);
        toast.error(describeError(error, t));
      },
    });
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button variant="ghost" className="w-full sm:w-auto">
          <Trash2 />
          {t("mariachi.draft.discard.button")}
        </Button>
      }
      title={t("mariachi.draft.discard.confirmTitle")}
      text={t("mariachi.draft.discard.confirmText")}
      confirmLabel={t("mariachi.draft.discard.confirm")}
      cancelLabel={t("mariachi.draft.discard.cancel")}
      pending={discard.isPending}
      onConfirm={confirm}
    />
  );
}

export { DiscardPortrait };
