import { Link } from "@tanstack/react-router";
import { Guitar, Heart, House, Library } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useShowBottomNav } from "@/hooks/use-app-chrome";

const ITEMS = [
  { to: "/", key: "home", Icon: House, exact: true },
  { to: "/dashboard", key: "serenade", Icon: Heart, exact: false },
  { to: "/mariachi", key: "mariachi", Icon: Guitar, exact: false },
  { to: "/history", key: "history", Icon: Library, exact: false },
] as const;

/** The phone's navigation: fixed to the bottom of the window, over the home indicator when there is one */
function BottomNav() {
  const { t } = useTranslation();
  if (!useShowBottomNav()) return null;

  return (
    <nav
      aria-label={t("nav.label")}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-plum/10 bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {ITEMS.map(({ to, key, Icon, exact }) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={{ exact }}
              className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.72rem] font-semibold text-ink-soft outline-none transition-colors focus-visible:ring-4 focus-visible:ring-rose/40 focus-visible:ring-inset data-[status=active]:text-rose"
            >
              <Icon aria-hidden className="size-5" />
              {t(`nav.${key}`)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export { BottomNav };
