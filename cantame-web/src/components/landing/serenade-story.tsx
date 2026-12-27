import { useTranslation } from "react-i18next";
import { SunsetCover } from "@/components/vinyl/sunset-cover";
import { Vinyl } from "@/components/vinyl/vinyl";
import { SampleDedication } from "./listen";

const STEPS = ["step1", "step2", "step3"] as const;

/**
 * The serenade, told after the mariachi, for the months in which it cannot be started: what it is and when it opens.
 * On a phone the record comes first, then the text; from 768px the record is on the left.
 */
function SerenadeStory() {
  const { t } = useTranslation();
  return (
    <section id="serenata" className="scroll-mt-6 bg-blush">
      <div className="mx-auto grid max-w-[1304px] items-center gap-x-12 gap-y-9 px-5 py-16 sm:px-8 md:grid-cols-2 md:py-20">
        <div aria-hidden className="relative flex items-center md:mx-auto md:w-full md:max-w-xl">
          <SunsetCover className="relative z-10 w-[56%] rounded-xl shadow-card md:w-[64%]" />
          <Vinyl className="-ml-[14%] w-[58%] md:-ml-[16%] md:w-[60%]" />
        </div>
        <div>
          <h2 className="text-[2.2rem] leading-tight font-extrabold text-ink sm:text-[3.2rem]">
            {t("landing.seasonStory.titleLead")} <em className="text-rose">{t("landing.seasonStory.titleAccent")}</em>
          </h2>
          <ol className="mt-6 space-y-4">
            {STEPS.map((key, index) => (
              <li key={key} className="flex items-start gap-4 text-ink-soft">
                <span aria-hidden className="w-4 shrink-0 font-display text-[1.25rem] leading-snug font-extrabold text-rose">
                  {index + 1}
                </span>
                <span className="leading-relaxed">{t(`landing.seasonStory.${key}`)}</span>
              </li>
            ))}
          </ol>
          <SampleDedication className="mt-7 rounded-[20px] bg-white p-5 shadow-soft" />
        </div>
      </div>
    </section>
  );
}

export { SerenadeStory };
