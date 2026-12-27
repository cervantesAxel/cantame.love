import { Archive, X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Dialog } from "radix-ui";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import useArchivePortrait from "@/hooks/mutations/portrait/use-archive-portrait";
import { describeError } from "@/lib/error-message";

/** Finishing a mariachi is irreversible, so it is one quiet row at the end of the editor with a button and a confirmation */
function ArchivePortrait({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const archive = useArchivePortrait(slug);

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <Archive aria-hidden className="mt-0.5 size-5 shrink-0 text-plum" />
        <div>
          <p className="font-bold text-ink">{t("mariachi.builder.archive.title")}</p>
          <p className="mt-0.5 text-[0.92rem] text-ink-soft">{t("mariachi.builder.archive.text")}</p>
        </div>
      </div>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger asChild>
          <Button variant="outline" className="w-full lg:w-auto">
            {t("mariachi.builder.archive.button")}
          </Button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-vinyl/70 backdrop-blur-sm" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(94vw,28rem)] -translate-x-1/2 -translate-y-1/2 rounded-[28px] bg-paper p-6 shadow-card outline-none sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <Dialog.Title className="font-display text-2xl font-extrabold text-ink">
                {t("mariachi.builder.archive.confirmTitle")}
              </Dialog.Title>
              <Dialog.Close
                aria-label={t("common.close")}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-blush focus-visible:ring-4 focus-visible:ring-rose/40"
              >
                <X className="size-5" />
              </Dialog.Close>
            </div>
            <Dialog.Description className="mt-2 text-ink-soft">{t("mariachi.builder.archive.confirmText")}</Dialog.Description>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="ghost" onClick={() => setOpen(false)} disabled={archive.isPending}>
                {t("mariachi.builder.archive.cancel")}
              </Button>
              <Button
                disabled={archive.isPending}
                onClick={() =>
                  archive.mutate(undefined, {
                    onSuccess: () => {
                      setOpen(false);
                      toast.success(t("mariachi.builder.archive.done"));
                    },
                    onError: (error) => {
                      setOpen(false);
                      toast.error(describeError(error, t));
                    },
                  })
                }
              >
                {archive.isPending && <Spinner />}
                {t("mariachi.builder.archive.confirm")}
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

export { ArchivePortrait };
