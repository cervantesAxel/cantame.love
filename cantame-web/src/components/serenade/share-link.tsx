import { Check, Copy, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { whatsappShareUrl } from "@/lib/share";
import { StoryButton } from "./story-button";

/**
 * The serenade's link: copy it, send it, make the Instagram story that asks for dedications.
 * A phone gets the link with its copy icon and two big buttons, "Compartir" (the phone's own share
 * menu, or the link copied when there is none) and the story; a wide screen gets the copy button and the
 * WhatsApp shortcut.
 */
type ShareTexts = { nativeTitle: string; nativeText: string; whatsappText: string };

function ShareLink({ url, onStory, texts }: { url: string; onStory?: () => void; texts?: ShareTexts }) {
  const { t } = useTranslation();
  // Serenades are the default: another page that shares a link passes its own words
  const words = texts ?? {
    nativeTitle: t("serenade.share.nativeTitle"),
    nativeText: t("serenade.share.nativeText"),
    whatsappText: t("serenade.share.whatsappText", { url }),
  };
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const display = url.replace(/^https?:\/\//, "");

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

  return (
    <div>
      <p id="share-link-label" className="text-[0.8rem] font-bold text-ink">
        {t("serenade.share.label")}
      </p>

      {/* Phone */}
      <div className="md:hidden">
        <div className="relative mt-2">
          <p
            aria-labelledby="share-link-label"
            title={url}
            className="truncate rounded-xl border border-plum/20 bg-white py-3.5 pr-14 pl-4 text-[0.9rem] text-ink-soft"
          >
            {display}
          </p>
          <button
            type="button"
            onClick={() => void copy()}
            aria-label={t("serenade.share.copy")}
            aria-live="polite"
            className="absolute top-1/2 right-1 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-rose outline-none transition-colors hover:bg-blush focus-visible:ring-4 focus-visible:ring-rose/40"
          >
            {copied ? <Check className="size-[1.15rem]" /> : <Copy className="size-[1.15rem]" />}
          </button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Button onClick={() => void share()}>
            <Share2 />
            {t("serenade.share.share")}
          </Button>
          {onStory && <StoryButton variant="soft" onClick={onStory} />}
        </div>
      </div>

      {/* Wide screen */}
      <div className="hidden md:block">
        <div className="mt-2 flex items-center gap-3">
          <p
            aria-labelledby="share-link-label"
            title={url}
            className="min-w-0 flex-1 truncate rounded-lg border border-plum/20 bg-white px-4 py-3 text-[0.9rem] text-ink-soft"
          >
            {display}
          </p>
          <Button variant="rose" size="sm" onClick={() => void copy()} aria-live="polite" className="w-44">
            {copied ? <Check /> : <Copy />}
            {copied ? t("serenade.share.copied") : t("serenade.share.copy")}
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-6">
          <Button asChild variant="link" size="text" className="px-0">
            <a href={whatsappShareUrl(url, words.whatsappText)} target="_blank" rel="noopener noreferrer">
              {t("serenade.share.whatsapp")}
            </a>
          </Button>
          {onStory && <StoryButton onClick={onStory} />}
        </div>
      </div>
    </div>
  );
}

export { ShareLink };
