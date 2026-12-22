import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useLogout from "@/hooks/mutations/use-logout";
import useMe from "@/hooks/queries/use-me";

const linkClasses = "rounded-full px-1 py-1 text-[0.95rem] font-medium text-ink-500 transition-colors hover:text-ink-900";
const activeClasses = { className: "font-semibold text-rose-600 hover:text-rose-600" };

function SiteHeader() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: user, isPending } = useMe();
  const logout = useLogout();

  const links = [
    { to: "/", label: t("nav.home"), exact: true },
    ...(user
      ? [
          { to: "/dashboard", label: t("nav.serenade"), exact: false },
          { to: "/history", label: t("nav.history"), exact: false },
        ]
      : []),
  ] as const;

  const nav = links.map(({ to, label, exact }) => (
    <Link key={to} to={to} className={linkClasses} activeProps={activeClasses} activeOptions={{ exact }}>
      {label}
    </Link>
  ));

  return (
    <header className="sticky top-0 z-30 border-b border-ink-800/5 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Logo />
        <nav aria-label={t("nav.label")} className="flex items-center gap-7">
          <div className="hidden items-center gap-7 sm:flex">{nav}</div>
          {isPending ? (
            <Skeleton className="h-11 w-28 rounded-full" />
          ) : user ? (
            <div className="flex items-center gap-1">
              <span className="hidden max-w-36 truncate text-sm font-medium text-ink-500 md:inline">
                {t("nav.greeting", { name: user.displayName.split(" ")[0] })}
              </span>
              <Button
                variant="ghost"
                size="sm"
                disabled={logout.isPending}
                onClick={() => logout.mutate(undefined, { onSettled: () => void navigate({ to: "/" }) })}
              >
                {t("nav.logout")}
              </Button>
            </div>
          ) : (
            <Button asChild size="md">
              <Link to="/login">
                {t("nav.start")}
                <ArrowRight />
              </Link>
            </Button>
          )}
        </nav>
      </div>
      {links.length > 1 && <div className="flex justify-center gap-7 border-t border-ink-800/5 py-2 sm:hidden">{nav}</div>}
    </header>
  );
}

export { SiteHeader };
