import { Copy, Download, Share2, Shuffle, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useStoryExport } from "@/components/stories/use-story-export";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { crowdLooks } from "@/lib/mariachi-crowd";
import { PORTRAIT_RESULT_STORY_FILE, PORTRAIT_STORY_FILE, STORY_HEIGHT, STORY_WIDTH } from "@/lib/story";
import { DRAWABLE_IDS } from "./items";
import { PortraitResultStory, type PortraitResult } from "./portrait-result-story";
import { PortraitStory } from "./portrait-story";

const PREVIEW_SCALE = 0.3;
const CROWD_SIZE = 3;

type PortraitStoryDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  slug: string;
  ownerName: string;
  url: string;
  /** Given when the mariachi is finished: the story is then how it turned out, not the invitation */
  result?: PortraitResult;
};

/**
 * The story for Instagram. While the mariachi is being built it is the invitation: a crowd of made-up mariachis, the
 * owner's own kept hidden, and a button for another crowd. Once finished it is the result: the two real figures.
 */
function PortraitStoryDialog({ open, onOpenChange, slug, ownerName, url, result }: PortraitStoryDialogProps) {
  const { t } = useTranslation();
  // The first crowd is the same every time for a portrait; each press gives another one
  const [round, setRound] = useState(0);
  const crowd = useMemo(() => crowdLooks(`${slug}:${round}`, CROWD_SIZE, DRAWABLE_IDS), [slug, round]);
  const exportRef = useRef<HTMLDivElement>(null);
  const { busy, download, share, canShare } = useStoryExport(exportRef, result ? PORTRAIT_RESULT_STORY_FILE : PORTRAIT_STORY_FILE);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t("serenade.share.copied"));
    } catch {
      toast.error(t("serenade.share.copyFailed"));
    }
  }

  function story(ref?: React.Ref<HTMLDivElement>) {
    return result ? (
      <PortraitResultStory ref={ref} ownerName={ownerName} url={url} result={result} />
    ) : (
      <PortraitStory ref={ref} ownerName={ownerName} url={url} crowd={crowd} />
    );
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-vinyl/70 backdrop-blur-sm" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[92svh] w-[min(94vw,52rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[28px] bg-paper p-6 shadow-card outline-none sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="font-display text-3xl font-extrabold text-ink">{t("stories.title")}</Dialog.Title>
              <Dialog.Description className="mt-1 text-[0.92rem] text-ink-soft">{t(result ? "stories.portraitResult.text" : "stories.portrait.text")}</Dialog.Description>
            </div>
            <Dialog.Close
              aria-label={t("common.close")}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-blush focus-visible:ring-4 focus-visible:ring-rose/40"
            >
              <X className="size-5" />
            </Dialog.Close>
          </div>

          <div className="mt-6 grid gap-8 sm:grid-cols-[auto_1fr]">
            <div
              aria-hidden
              className="mx-auto overflow-hidden rounded-2xl shadow-card"
              style={{ width: STORY_WIDTH * PREVIEW_SCALE, height: STORY_HEIGHT * PREVIEW_SCALE }}
            >
              <div style={{ transform: `scale(${PREVIEW_SCALE})`, transformOrigin: "top left", width: STORY_WIDTH, height: STORY_HEIGHT }}>
                {story()}
              </div>
            </div>
            <div className="flex flex-col">
              {!result && (
                <Button variant="outline" onClick={() => setRound((current) => current + 1)} className="self-start">
                  <Shuffle />
                  {t("stories.portrait.shuffle")}
                </Button>
              )}
              <div className="mt-6 flex flex-wrap gap-3 sm:mt-auto">
                <Button onClick={() => void download()} disabled={busy !== null}>
                  {busy === "download" ? <Spinner /> : <Download />}
                  {t("stories.download")}
                </Button>
                <Button variant="soft" onClick={() => void copyLink()}>
                  <Copy />
                  {t("serenade.share.copy")}
                </Button>
                {canShare && (
                  <Button variant="outline" onClick={() => void share()} disabled={busy !== null}>
                    {busy === "share" ? <Spinner /> : <Share2 />}
                    {t("stories.share")}
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* The picture that gets exported, at its real size, in a 0×0 holder that clips it (see StoryDialog) */}
          <div aria-hidden className="pointer-events-none absolute top-0 left-0 size-0 overflow-hidden">
            {story(exportRef)}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export { PortraitStoryDialog };
