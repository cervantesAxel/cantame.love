import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AccountMenu } from "@/components/layout/account-menu";
import useMe from "@/hooks/queries/use-me";
import { useIsLoginPage, useIsPublicPage } from "@/hooks/use-app-chrome";
import { cn } from "@/lib/cn";

const linkClasses = "inline-flex min-h-11 items-center rounded-md px-1 text-[0.9rem] font-semibold text-ink transition-colors hover:text-rose";
const activeProps = { className: "text-rose" };

function SiteHeader() {
  const { t } = useTranslation();
  const { data: user, isPending } = useMe();
  const isPublic = useIsPublicPage();
  const isLogin = useIsLoginPage();

  return (
    <header className="relative z-30 border-b border-plum/10 bg-paper">
      <div className="mx-auto flex min-h-16 max-w-[1304px] items-center justify-between gap-4 px-5 sm:px-8 md:min-h-[72px]">
        {/* The logo is the way home: there is no "Inicio" */}
        <Logo />
        <nav aria-label={t("nav.label")} className="flex items-center gap-5 md:gap-6">
          {/* On a phone the links of an account live in the bottom bar, and a visitor only has the way in */}
          <div className="hidden items-center gap-5 md:flex md:gap-6">
            {user ? (
              <>
                <Link to="/dashboard" className={linkClasses} activeProps={activeProps}>
                  {t("nav.serenade")}
                </Link>
                <Link to="/mariachi" className={linkClasses} activeProps={activeProps}>
                  {t("nav.mariachi")}
                </Link>
              </>
            ) : (
              // The two things the site does, as the anchors of the landing
              <>
                <Link to="/" hash="mariachi" className={linkClasses}>
                  {t("nav.anchorMariachi")}
                </Link>
                <Link to="/" hash="serenata" className={linkClasses}>
                  {t("nav.anchorSerenade")}
                </Link>
              </>
            )}
          </div>
          {isPending ? (
            <Skeleton className={cn("h-11 w-24 rounded-full", isPublic && "max-md:hidden")} />
          ) : user ? (
            // A visitor of a public serenade has no account button
            !isPublic && <AccountMenu />
          ) : (
            // Not on the login itself: the button would lead to where the person already is
            !isLogin && (
              <Button asChild variant="outline" size="sm" className={cn(isPublic && "max-md:hidden")}>
                <Link to="/login">{t("nav.login")}</Link>
              </Button>
            )
          )}
        </nav>
      </div>
    </header>
  );
}

export { SiteHeader };
