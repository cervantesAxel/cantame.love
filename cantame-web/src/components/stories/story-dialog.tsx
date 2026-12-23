import { Copy, Download, Share2, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/cn";
import { availableStories, STORY_HEIGHT, STORY_WIDTH, storyFileName, type StoryKind } from "@/lib/story";
import type { Dedication } from "@/types/dedication";
import { Story } from "./story-templates";

const PREVIEW_SCALE = 0.3;

type StoryDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ownerName: string;
  /** The disc that is loaded in the player */
  selected: Dedication | undefined;
  dedications: Dedication[];
  opensAt: string;
  url: string;
  /** Before it opens only the invitation can be made */
  opened: boolean;
};

/** Pick one of the three stories, see it, and take it as a 1080×1920 picture to post on Instagram */
function StoryDialog({ open, onOpenChange, ownerName, selected, dedications, opensAt, url, opened }: StoryDialogProps) {
  const { t } = useTranslation();
  const kinds = useMemo(() => availableStories(selected, dedications, opened), [selected, dedications, opened]);
  const [picked, setPicked] = useState<StoryKind>("invite");
  const kind = kinds.includes(picked) ? picked : (kinds[0] ?? "disc");
  const [busy, setBusy] = useState<"download" | "share" | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  async function render(): Promise<Blob> {
    const node = exportRef.current;
    if (!node) throw new Error("story-missing");
    // Loaded on demand: it is only needed here, and it is not small
    const { toBlob } = await import("html-to-image");
    const blob = await toBlob(node, { width: STORY_WIDTH, height: STORY_HEIGHT, pixelRatio: 1, cacheBust: true });
    if (!blob) throw new Error("story-empty");
    return blob;
  }

  async function download() {
    setBusy("download");
    try {
      const url = URL.createObjectURL(await render());
      const link = document.createElement("a");
      link.href = url;
      link.download = storyFileName(kind);
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      toast.error(t("stories.error"));
    } finally {
      setBusy(null);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t("serenade.share.copied"));
    } catch {
      toast.error(t("serenade.share.copyFailed"));
    }
  }

  async function share() {
    setBusy("share");
    try {
      const file = new File([await render()], storyFileName(kind), { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
      else await download();
    } catch (error) {
      // Closing the share sheet is not a failure
      if (!(error instanceof DOMException && error.name === "AbortError")) toast.error(t("stories.error"));
    } finally {
      setBusy(null);
    }
  }

  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const storyProps = { kind, ownerName, dedication: selected, dedications, opensAt, url };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-vinyl/70 backdrop-blur-sm" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[92svh] w-[min(94vw,52rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[28px] bg-paper p-6 shadow-card outline-none sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="font-display text-3xl font-extrabold text-ink">{t("stories.title")}</Dialog.Title>
              <Dialog.Description className="mt-1 text-[0.92rem] text-ink-soft">
                {t(opened ? "stories.text" : "stories.textInvite")}
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label={t("common.close")}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-blush focus-visible:ring-4 focus-visible:ring-rose/40"
            >
              <X className="size-5" />
            </Dialog.Close>
          </div>

          {kinds.length === 0 ? (
            <p className="mt-8 text-ink-soft">{t("stories.none")}</p>
          ) : (
            <div className="mt-6 grid gap-8 sm:grid-cols-[auto_1fr]">
              <div
                aria-hidden
                className="mx-auto overflow-hidden rounded-2xl shadow-card"
                style={{ width: STORY_WIDTH * PREVIEW_SCALE, height: STORY_HEIGHT * PREVIEW_SCALE }}
              >
                <div style={{ transform: `scale(${PREVIEW_SCALE})`, transformOrigin: "top left", width: STORY_WIDTH, height: STORY_HEIGHT }}>
                  <Story {...storyProps} />
                </div>
              </div>

              <div className="flex flex-col">
                <div role="radiogroup" aria-label={t("stories.title")} className="grid gap-2">
                  {kinds.map((option) => (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={option === kind}
                      onClick={() => setPicked(option)}
                      className={cn(
                        "min-h-11 rounded-xl border px-4 py-2.5 text-left outline-none transition focus-visible:ring-4 focus-visible:ring-rose/40",
                        option === kind ? "border-rose bg-white text-ink shadow-soft" : "border-plum/15 text-ink-soft hover:bg-white",
                      )}
                    >
                      <span className="block text-[0.95rem] font-bold">{t(`stories.kinds.${option}.name`)}</span>
                      <span className="block text-[0.8rem]">{t(`stories.kinds.${option}.text`)}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap gap-3 sm:mt-auto">
                  <Button onClick={() => void download()} disabled={busy !== null}>
                    {busy === "download" ? <Spinner /> : <Download />}
                    {t("stories.download")}
                  </Button>
                  {kind === "invite" && (
                    <Button variant="soft" onClick={() => void copyLink()}>
                      <Copy />
                      {t("serenade.share.copy")}
                    </Button>
                  )}
                  {canShare && (
                    <Button variant="outline" onClick={() => void share()} disabled={busy !== null}>
                      {busy === "share" ? <Spinner /> : <Share2 />}
                      {t("stories.share")}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* The picture that gets exported, at its real size. The holder is 0×0 and clips it: the dialog is centred
              with a translate, which makes it the containing block of anything fixed inside, so a 1920px picture
              left "outside the screen" still stretched the dialog downwards with empty scroll */}
          {kinds.length > 0 && (
            <div aria-hidden className="pointer-events-none absolute top-0 left-0 size-0 overflow-hidden">
              <Story ref={exportRef} {...storyProps} />
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export { StoryDialog };
