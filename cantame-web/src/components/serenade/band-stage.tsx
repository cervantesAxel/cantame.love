import { useTranslation } from "react-i18next";
import { EXAMPLE_BAND } from "@/components/landing/example-looks";
import { AROUND_STAGE, FloatingHearts } from "@/components/layout/floating-hearts";
import { MariachiFigure } from "@/components/mariachi/mariachi-figure";
import { SealedBox } from "@/components/vinyl/sealed-box";
import { cn } from "@/lib/cn";

/**
 * The lilac stage of the owner's page: three mariachis playing, each as its own clothes ask, and the sleeves that have
 * arrived in a small crate in front of them. The band is the same for everybody, made up: it says nothing about
 * who dedicated what, which stays secret until the opening. Only the crate follows the real count.
 */
function BandStage({ count, pending }: { count: number; pending: boolean }) {
  const { t } = useTranslation();
  return (
    <div className="relative mx-auto max-w-[28rem]">
      <FloatingHearts spots={AROUND_STAGE} />
      <div role="img" aria-label={t("dashboard.owner.bandLabel")} className="relative z-10 flex items-end justify-center gap-1 sm:gap-2">
        {EXAMPLE_BAND.map((look, i) => (
          // The one in the middle stands a little bigger, as the front of a band does
          <MariachiFigure key={i} look={look} animate className={cn("shrink-0", i === 1 ? "w-[38%]" : "w-[29%]")} />
        ))}
      </div>
      <SealedBox count={count} pending={pending} className="relative z-10 mt-1 max-w-[9.5rem] sm:max-w-[12rem]" />
    </div>
  );
}

export { BandStage };
