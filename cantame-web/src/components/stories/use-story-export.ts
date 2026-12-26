import { type RefObject, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { STORY_HEIGHT, STORY_WIDTH } from "@/lib/story";

/** Turn a story drawn on the page into a 1080×1920 picture, and download it or hand it to the share sheet */
export function useStoryExport(exportRef: RefObject<HTMLDivElement | null>, fileName: string) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState<"download" | "share" | null>(null);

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
      link.download = fileName;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      toast.error(t("stories.error"));
    } finally {
      setBusy(null);
    }
  }

  async function share() {
    setBusy("share");
    try {
      const file = new File([await render()], fileName, { type: "image/png" });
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
  return { busy, download, share, canShare };
}
