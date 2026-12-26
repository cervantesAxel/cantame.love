import { X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Dialog } from "radix-ui";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import useArchivePortrait from "@/hooks/mutations/portrait/use-archive-portrait";
import { describeError } from "@/lib/error-message";

/** Finishing a mariachi is irreversible, so it takes a button and a confirmation */
function ArchivePortrait({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const archive = useArchivePortrait(slug);

  return (
    <section className="space-y-4 rounded-[28px] border border-plum/10 p-5 sm:p-7">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink">{t("mariachi.builder.archive.title")}</h2>
        <p className="mt-1 max-w-2xl text-[0.92rem] text-ink-soft">{t("mariachi.builder.archive.text")}</p>
      </div>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger asChild>
          <Button variant="outline">{t("mariachi.builder.archive.button")}</Button>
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
    </section>
  );
}

export { ArchivePortrait };
