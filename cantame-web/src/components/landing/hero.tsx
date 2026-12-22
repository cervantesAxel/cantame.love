import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import useMe from "@/hooks/queries/use-me";
import { ShowcaseCard } from "./showcase-card";

function Hero() {
  const { t } = useTranslation();
  const { data: user } = useMe();

  return (
    <section className="relative">
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-40 -z-10 size-[34rem] rounded-full bg-blush-300/70 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute top-40 -left-48 -z-10 size-[30rem] rounded-full bg-lilac/20 blur-3xl" />

      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-14 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
        <div className="animate-rise">
          <Badge variant="eyebrow">
            <Sparkles className="size-3.5" />
            {t("landing.eyebrow")}
          </Badge>

          <h1 className="mt-6 text-5xl leading-[1.02] font-bold text-ink-900 sm:text-6xl lg:text-7xl">
            {t("landing.title")}
            <span className="text-rose-500">.</span>
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-500">{t("landing.subtitle")}</p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button asChild variant="rose" size="lg">
              <Link to={user ? "/dashboard" : "/login"}>
                {user ? t("landing.ctaDashboard") : t("landing.ctaStart")}
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="lg">
              <a href="#como-funciona">{t("landing.ctaHow")}</a>
            </Button>
          </div>
        </div>

        <ShowcaseCard />
      </div>
    </section>
  );
}

export { Hero };
