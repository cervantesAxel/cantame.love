import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { whatsappShareUrl } from "@/lib/share";

/** The serenade's link with its copy button, plus the shortcut to send it by WhatsApp */
function ShareLink({ url, children }: { url: string; children?: React.ReactNode }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t("serenade.share.copyFailed"));
    }
  }

  return (
    <div>
      <p id="share-link-label" className="text-[0.8rem] font-bold text-ink">
        {t("serenade.share.label")}
      </p>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
        <p
          aria-labelledby="share-link-label"
          title={url}
          className="min-w-0 flex-1 truncate rounded-lg border border-plum/20 bg-white px-4 py-3 text-[0.9rem] text-ink-soft"
        >
          {url.replace(/^https?:\/\//, "")}
        </p>
        <Button variant="rose" size="sm" onClick={() => void copy()} aria-live="polite" className="sm:w-44">
          {copied ? <Check /> : <Copy />}
          {copied ? t("serenade.share.copied") : t("serenade.share.copy")}
        </Button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-6">
        <Button asChild variant="link" size="text" className="px-0">
          <a href={whatsappShareUrl(url, t("serenade.share.whatsappText", { url }))} target="_blank" rel="noopener noreferrer">
            {t("serenade.share.whatsapp")}
          </a>
        </Button>
        {children}
      </div>
    </div>
  );
}

export { ShareLink };
