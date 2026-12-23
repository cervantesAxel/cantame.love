import { Link, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useLogout from "@/hooks/mutations/use-logout";
import useMe from "@/hooks/queries/use-me";

const linkClasses = "inline-flex min-h-11 items-center rounded-md px-1 text-[0.9rem] font-semibold text-ink transition-colors hover:text-rose";
const activeProps = { className: "text-rose" };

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
    <Link key={to} to={to} className={linkClasses} activeProps={activeProps} activeOptions={{ exact }}>
      {label}
    </Link>
  ));

  return (
    <header className="relative z-30 border-b border-plum/10 bg-paper">
      <div className="mx-auto flex min-h-[72px] max-w-[1304px] items-center justify-between gap-4 px-5 sm:px-8">
        <Logo />
        <nav aria-label={t("nav.label")} className="flex items-center gap-5 sm:gap-6">
          <div className="hidden items-center gap-5 sm:flex sm:gap-6">{nav}</div>
          {isPending ? (
            <Skeleton className="h-11 w-24 rounded-full" />
          ) : user ? (
            <>
              <span className="hidden max-w-36 truncate text-[0.9rem] text-ink-soft md:inline">
                {t("nav.greeting", { name: user.displayName.split(" ")[0] })}
              </span>
              <button
                type="button"
                disabled={logout.isPending}
                onClick={() => logout.mutate(undefined, { onSettled: () => void navigate({ to: "/" }) })}
                className="inline-flex min-h-11 items-center rounded-md px-1 text-[0.9rem] font-bold text-ink hover:text-rose disabled:opacity-50"
              >
                {t("nav.logout")}
              </button>
            </>
          ) : (
            <Button asChild size="sm">
              <Link to="/login">{t("nav.start")}</Link>
            </Button>
          )}
        </nav>
      </div>
      {links.length > 1 && (
        <div className="flex justify-center gap-6 border-t border-plum/10 sm:hidden">{nav}</div>
      )}
    </header>
  );
}

export { SiteHeader };
