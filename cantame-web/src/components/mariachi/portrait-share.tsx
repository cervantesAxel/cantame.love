import { Check, Copy, ImagePlus, MessageCircle, Share2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import useShareLink from "@/hooks/use-share-link";
import { whatsappShareUrl } from "@/lib/share";

/**
 * Where the owner asks for songs: the link to copy or send, WhatsApp, and the Instagram story that asks for them. A
 * phone leads with the "Compartir enlace" button (its own share menu, or the link copied where there is none); a wide
 * screen shows the link with its copy button. Once the mariachi is finished it is about sharing how it ended up.
 */
function PortraitShare({ url, archived, onStory }: { url: string; archived: boolean; onStory: () => void }) {
  const { t } = useTranslation();
  const words = {
    nativeTitle: t("mariachi.builder.share.nativeTitle"),
    nativeText: t("mariachi.builder.share.nativeText"),
    whatsappText: t("mariachi.builder.share.whatsappText", { url }),
  };
  const { copied, copy, share } = useShareLink(url, words);
  const display = url.replace(/^https?:\/\//, "");

  return (
    <section aria-labelledby="portrait-share-title" className="rounded-[24px] bg-blush p-5">
      <h3 id="portrait-share-title" className="font-display text-[1.5rem] leading-tight font-bold text-ink">
        {t(archived ? "mariachi.builder.share.titleDone" : "mariachi.builder.share.heading")}
      </h3>
      <p className="mt-1 text-[0.95rem] text-ink-soft">{t(archived ? "mariachi.builder.share.locked" : "mariachi.builder.share.text")}</p>

      {/* Phone */}
      <Button size="lg" className="mt-4 w-full md:hidden" onClick={() => void share()}>
        <Share2 />
        {t("mariachi.builder.share.shareLink")}
      </Button>
      {/* Wide screen: the link, with its copy button inside it */}
      <div className="mt-4 hidden items-center gap-2 rounded-full bg-white py-1.5 pr-1.5 pl-5 md:flex">
        <p title={url} className="min-w-0 flex-1 truncate text-[0.92rem] text-ink-soft">
          {display}
        </p>
        <Button variant="rose" size="sm" onClick={() => void copy()} aria-live="polite" className="shrink-0">
          {copied ? <Check /> : <Copy />}
          {copied ? t("mariachi.builder.share.copied") : t("mariachi.builder.share.copy")}
        </Button>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 min-[380px]:grid-cols-2">
        <Button asChild variant="outline">
          <a href={whatsappShareUrl(url, words.whatsappText)} target="_blank" rel="noopener noreferrer">
            <MessageCircle />
            {t("mariachi.builder.share.whatsapp")}
          </a>
        </Button>
        <Button variant="outline" onClick={onStory}>
          <ImagePlus />
          {t("mariachi.builder.share.story")}
        </Button>
      </div>
    </section>
  );
}

export { PortraitShare };
