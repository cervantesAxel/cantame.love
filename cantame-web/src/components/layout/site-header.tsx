import { Link, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AccountMenu } from "@/components/layout/account-menu";
import useLogout from "@/hooks/mutations/use-logout";
import useMe from "@/hooks/queries/use-me";
import { useIsPublicPage } from "@/hooks/use-app-chrome";
import { cn } from "@/lib/cn";

const linkClasses = "inline-flex min-h-11 items-center rounded-md px-1 text-[0.9rem] font-semibold text-ink transition-colors hover:text-rose";
const activeProps = { className: "text-rose" };

function SiteHeader() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: user, isPending } = useMe();
  const logout = useLogout();
  const isPublic = useIsPublicPage();

  const links = [
    { to: "/", label: t("nav.home"), exact: true },
    ...(user
      ? [
          { to: "/dashboard", label: t("nav.serenade"), exact: false },
          { to: "/mariachi", label: t("nav.mariachi"), exact: false },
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
      <div className="mx-auto flex min-h-16 max-w-[1304px] items-center justify-between gap-4 px-5 sm:px-8 md:min-h-[72px]">
        <Logo />
        <nav aria-label={t("nav.label")} className="flex items-center gap-5 md:gap-6">
          {/* On a phone the links live in the bottom bar */}
          <div className="hidden items-center gap-5 md:flex md:gap-6">{nav}</div>
          {isPending ? (
            <Skeleton className={cn("h-11 w-24 rounded-full", isPublic && "max-md:hidden")} />
          ) : user ? (
            <>
              <span className="hidden max-w-36 truncate text-[0.9rem] text-ink-soft md:inline">
                {t("nav.greeting", { name: user.displayName.split(" ")[0] })}
              </span>
              <button
                type="button"
                disabled={logout.isPending}
                onClick={() => logout.mutate(undefined, { onSettled: () => void navigate({ to: "/" }) })}
                className="hidden min-h-11 items-center rounded-md px-1 text-[0.9rem] font-bold text-ink hover:text-rose disabled:opacity-50 md:inline-flex"
              >
                {t("nav.logout")}
              </button>
              {/* A visitor of a public serenade has no account button on a phone */}
              {!isPublic && <AccountMenu className="md:hidden" />}
            </>
          ) : (
            <Button asChild size="sm" className={cn(isPublic && "max-md:hidden")}>
              <Link to="/login">{t("nav.start")}</Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}

export { SiteHeader };
