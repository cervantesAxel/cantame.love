import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

export type ShareTexts = { nativeTitle: string; nativeText: string; whatsappText: string };

/**
 * What a link needs to be copied and sent: the clipboard (with the failure told to the person) and the phone's own
 * share menu, which falls back to copying where there is none. Shared by the full panel of the link and the single
 * "Compartir" button.
 */
function useShareLink(url: string, words: ShareTexts) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  /** Returns whether it was copied; the failure is already told to the person */
  async function writeToClipboard(): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(url);
      return true;
    } catch {
      toast.error(t("serenade.share.copyFailed"));
      return false;
    }
  }

  async function copy() {
    if (!(await writeToClipboard())) return;
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }

  async function share() {
    if (typeof navigator.share !== "function") {
      if (await writeToClipboard()) toast.success(t("serenade.share.copied"));
      return;
    }
    try {
      await navigator.share({ title: words.nativeTitle, text: words.nativeText, url });
    } catch (error) {
      // Closing the menu is not a failure
      if (error instanceof DOMException && error.name === "AbortError") return;
      if (await writeToClipboard()) toast.success(t("serenade.share.copied"));
    }
  }

  return { copied, copy, share };
}

export default useShareLink;
