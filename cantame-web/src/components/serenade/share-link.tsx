import { Check, Copy, ImagePlus, MessageCircle, Share2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import useShareLink, { type ShareTexts } from "@/hooks/use-share-link";
import { whatsappShareUrl } from "@/lib/share";

/**
 * The serenade's link and the ways to send it. A wide screen leads with "Copiar enlace" and has WhatsApp and the
 * Instagram story beside each other. A phone leads with "Compartir enlace", which opens the phone's own share menu,
 * and keeps "Copiar" and the story under it. Where the browser has no share menu the first button simply copies, and
 * the second copy button would say the same thing twice, so it goes away.
 */
function ShareLink({ url, onStory, texts }: { url: string; onStory?: () => void; texts?: ShareTexts }) {
  const { t } = useTranslation();
  // Serenades are the default: another page that shares a link passes its own words
  const words = texts ?? {
    nativeTitle: t("serenade.share.nativeTitle"),
    nativeText: t("serenade.share.nativeText"),
    whatsappText: t("serenade.share.whatsappText", { url }),
  };
  const { copied, copy, share } = useShareLink(url, words);
  const display = url.replace(/^https?:\/\//, "");
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  return (
    <div>
      <p id="share-link-label" className="sr-only">
        {t("serenade.share.label")}
      </p>
      <p
        aria-labelledby="share-link-label"
        title={url}
        className="truncate rounded-xl border border-plum/20 bg-paper px-4 py-3.5 text-[0.9rem] text-ink-soft"
      >
        {display}
      </p>

      {/* Phone */}
      <div className="mt-3 space-y-3 md:hidden">
        {canShare ? (
          <Button size="lg" className="w-full" onClick={() => void share()}>
            <Share2 />
            {t("serenade.share.share")}
          </Button>
        ) : (
          <Button size="lg" className="w-full" onClick={() => void copy()} aria-live="polite">
            {copied ? <Check /> : <Copy />}
            {copied ? t("serenade.share.copied") : t("serenade.share.copy")}
          </Button>
        )}
        <div className={canShare && onStory ? "grid grid-cols-2 gap-3" : "grid grid-cols-1 gap-3"}>
          {canShare && (
            <Button variant="outline" onClick={() => void copy()} aria-live="polite">
              {copied ? <Check /> : <Copy />}
              {copied ? t("serenade.share.copiedShort") : t("serenade.share.copyShort")}
            </Button>
          )}
          {onStory && (
            <Button variant="outline" onClick={onStory}>
              <ImagePlus />
              {t("serenade.share.story")}
            </Button>
          )}
        </div>
      </div>

      {/* Wide screen */}
      <div className="mt-3 hidden space-y-3 md:block">
        <Button size="lg" className="w-full" onClick={() => void copy()} aria-live="polite">
          {copied ? <Check /> : <Copy />}
          {copied ? t("serenade.share.copied") : t("serenade.share.copy")}
        </Button>
        <div className={onStory ? "grid grid-cols-2 gap-3" : "grid grid-cols-1 gap-3"}>
          <Button asChild variant="outline">
            <a href={whatsappShareUrl(url, words.whatsappText)} target="_blank" rel="noopener noreferrer">
              <MessageCircle />
              {t("serenade.share.whatsapp")}
            </a>
          </Button>
          {onStory && (
            <Button variant="outline" onClick={onStory}>
              <ImagePlus />
              {t("serenade.share.story")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export { ShareLink };
