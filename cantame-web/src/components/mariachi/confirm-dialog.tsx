import { X } from "lucide-react";
import type { ReactNode } from "react";
import { Dialog } from "radix-ui";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The button that opens it */
  trigger: ReactNode;
  title: string;
  text: string;
  confirmLabel: string;
  cancelLabel: string;
  /** While the answer of the API is awaited, neither button can be used twice */
  pending: boolean;
  onConfirm: () => void;
};

/** The question before something that cannot be undone: what will happen, and a way back that is the first thing to read */
function ConfirmDialog({ open, onOpenChange, trigger, title, text, confirmLabel, cancelLabel, pending, onConfirm }: ConfirmDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-vinyl/70 backdrop-blur-sm" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(94vw,28rem)] -translate-x-1/2 -translate-y-1/2 rounded-[28px] bg-paper p-6 shadow-card outline-none sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="font-display text-2xl font-extrabold text-ink">{title}</Dialog.Title>
            <Dialog.Close
              aria-label={t("common.close")}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-blush focus-visible:ring-4 focus-visible:ring-rose/40"
            >
              <X className="size-5" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-2 text-ink-soft">{text}</Dialog.Description>
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={pending}>
              {cancelLabel}
            </Button>
            <Button disabled={pending} onClick={onConfirm}>
              {pending && <Spinner />}
              {confirmLabel}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export { ConfirmDialog };
