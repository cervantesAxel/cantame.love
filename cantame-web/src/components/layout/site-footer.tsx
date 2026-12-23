import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { HEART_SITE_URL } from "@/lib/env";

function SiteFooter() {
  const { t } = useTranslation();
  return (
    <footer className="relative z-10 border-t border-peach/40 bg-vinyl text-mist">
      <div className="mx-auto flex max-w-[1304px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-6 text-[0.9rem] sm:px-8">
        <p className="flex items-center gap-1.5">
          {t("footer.madeWith")} <Heart aria-label={t("footer.love")} className="size-4 fill-rose-light text-rose-light" />
        </p>
        <Link
          to="/privacidad"
          className="inline-flex min-h-11 items-center rounded-sm underline underline-offset-4 hover:text-peach"
        >
          {t("footer.privacy")}
        </Link>
        <a
          href={HEART_SITE_URL}
          className="inline-flex min-h-11 items-center rounded-sm font-bold text-white underline underline-offset-4 decoration-2 hover:text-peach"
        >
          {t("footer.backToHeart")}
        </a>
      </div>
    </footer>
  );
}

export { SiteFooter };
