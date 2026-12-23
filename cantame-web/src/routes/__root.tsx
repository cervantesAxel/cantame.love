import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, Link, Outlet } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { AppToaster } from "@/components/layout/app-toaster";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Notice } from "@/components/layout/notice";
import { PageShell } from "@/components/layout/page-shell";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { useShowBottomNav } from "@/hooks/use-app-chrome";
import { cn } from "@/lib/cn";

type RouterContext = { queryClient: QueryClient };

function NotFound() {
  const { t } = useTranslation();
  return (
    <PageShell>
      <Notice
        title={t("notFound.title")}
        action={
          <Button asChild>
            <Link to="/">{t("notFound.back")}</Link>
          </Button>
        }
      >
        {t("notFound.text")}
      </Notice>
    </PageShell>
  );
}

function Root() {
  const showBottomNav = useShowBottomNav();
  return (
    // On a phone the bottom bar is fixed over the end of the page: leave room for it (and for the home indicator)
    <div
      className={cn(
        "relative flex min-h-svh flex-col overflow-x-clip",
        showBottomNav && "max-md:pb-[calc(3.5rem+env(safe-area-inset-bottom))]",
      )}
    >
      <SiteHeader />
      <main className="relative z-10 flex flex-1 flex-col">
        <Outlet />
      </main>
      <SiteFooter />
      <BottomNav />
      <AppToaster />
    </div>
  );
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: Root,
  notFoundComponent: NotFound,
});
