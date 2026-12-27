import { Copy } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { EmbeddedApp } from "@/lib/embedded-browser";

const STEPS = ["menu", "browser"] as const;

/**
 * What the login shows, in place of its title, the Google button and the privacy paragraph, to a person who opened the
 * page inside another app's browser, where Google refuses the login: how to get out of it in two steps, the link ready
 * to paste, and a way to try anyway in case a real browser was taken for an embedded one.
 */
function EmbeddedBrowserNotice({ app, onForce }: { app: EmbeddedApp | null; onForce: () => void }) {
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
    <div>
      <h1 className="text-[2.6rem] leading-[1.05] font-extrabold text-ink sm:text-[3.4rem]">
        {t("login.embedded.titleLead")} <em className="block text-rose">{t("login.embedded.titleAccent")}</em>
      </h1>
      {/* When the app cannot be told, it names the three it knows rather than guess */}
      <p className="mt-3 text-lg text-ink-soft">{t("login.embedded.text", { app: t(`login.embedded.apps.${app ?? "unknown"}`) })}</p>

      <ol aria-label={t("login.embedded.stepsLabel")} className="mt-6 space-y-3">
        {STEPS.map((step, index) => (
          <li key={step} className="flex gap-4 text-ink-soft">
            <span aria-hidden className="w-4 shrink-0 font-display text-[1.4rem] leading-none font-bold text-rose">
              {index + 1}
            </span>
            <span>{t(`login.embedded.steps.${step}`)}</span>
          </li>
        ))}
      </ol>

      <Button variant="rose" size="lg" className="mt-7 w-full" onClick={() => void copy()}>
        <Copy />
        {t("login.embedded.copy")}
      </Button>
      {/* In case a browser is taken for an embedded one by mistake, the person is never locked out */}
      <div className="mt-2 flex justify-center">
        <Button variant="link" size="text" className="px-3" onClick={onForce}>
          {t("login.embedded.force")}
        </Button>
      </div>
    </div>
  );
}

export { EmbeddedBrowserNotice };
