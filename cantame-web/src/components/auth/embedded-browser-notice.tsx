import { Copy } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

/** What the login shows, instead of a button that would fail, to a person who opened the page inside another app's browser */
function EmbeddedBrowserNotice({ onForce }: { onForce: () => void }) {
  const { t } = useTranslation();

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(t("serenade.share.copied"));
    } catch {
      toast.error(t("serenade.share.copyFailed"));
    }
  }

  return (
    <div role="status" className="mt-8 rounded-2xl bg-blush px-5 py-5 text-left">
      <p className="font-bold text-ink">{t("login.embedded.title")}</p>
      <p className="mt-2 text-[0.92rem] leading-relaxed text-ink-soft">{t("login.embedded.text")}</p>
      <Button variant="rose" size="lg" className="mt-5 w-full" onClick={() => void copy()}>
        <Copy />
        {t("login.embedded.copy")}
      </Button>
      {/* In case a browser is taken for an embedded one by mistake, the person is never locked out */}
      <Button variant="link" size="text" className="mt-3 px-0" onClick={onForce}>
        {t("login.embedded.force")}
      </Button>
    </div>
  );
}

export { EmbeddedBrowserNotice };
