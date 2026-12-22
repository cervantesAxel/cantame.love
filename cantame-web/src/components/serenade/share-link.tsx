import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

function ShareLink({ url }: { url: string }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t("serenade.share.copyFailed"));
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <p
        className="min-w-0 flex-1 truncate rounded-2xl border border-ink-800/10 bg-white px-4 py-3 font-mono text-sm text-ink-700"
        title={url}
      >
        {url}
      </p>
      <Button variant={copied ? "soft" : "ink"} onClick={() => void copy()} aria-live="polite">
        {copied ? <Check /> : <Copy />}
        {copied ? t("serenade.share.copied") : t("serenade.share.copy")}
      </Button>
    </div>
  );
}

export { ShareLink };
