import { Share2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import useShareLink from "@/hooks/use-share-link";
import { cn } from "@/lib/cn";

/**
 * One button to send the public page of an opened serenade: the phone's share menu, or the link copied where
 * there is none. It invites people to listen, not to dedicate, which is what the full link panel does.
 */
function ShareButton({ url, className }: { url: string; className?: string }) {
  const { t } = useTranslation();
  const { share } = useShareLink(url, {
    nativeTitle: t("dashboard.opened.share.nativeTitle"),
    nativeText: t("dashboard.opened.share.nativeText"),
    whatsappText: t("dashboard.opened.share.whatsappText", { url }),
  });

  return (
    <Button
      variant="ghost"
      onClick={() => void share()}
      className={cn("bg-white/15 text-white hover:bg-white/25 hover:text-white", className)}
    >
      <Share2 />
      {t("dashboard.opened.share.button")}
    </Button>
  );
}

export { ShareButton };
