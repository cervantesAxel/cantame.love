import { Heart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { HEART_SITE_URL } from "@/lib/env";

function SiteFooter() {
  const { t } = useTranslation();
  return (
    <footer className="relative z-10 border-t border-ink-800/5 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 text-sm text-ink-400 sm:flex-row sm:px-8">
        <p className="flex items-center gap-1.5">
          {t("footer.madeWith")} <Heart aria-label={t("footer.love")} className="size-4 fill-rose-500 text-rose-500" />
        </p>
        <a href={HEART_SITE_URL} className="font-medium text-ink-500 underline-offset-4 hover:text-rose-600 hover:underline">
          {t("footer.backToHeart")}
        </a>
      </div>
    </footer>
  );
}

export { SiteFooter };
