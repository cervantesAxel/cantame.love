import { Play } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SunsetCover } from "@/components/vinyl/sunset-cover";
import { Vinyl } from "@/components/vinyl/vinyl";
import { Waveform } from "@/components/vinyl/waveform";

/** An example of an opened dedication, labelled as one. It is not anybody's data. */
function SampleDedication({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <figure className={className}>
      <blockquote className="font-display text-[1.05rem] leading-snug font-bold italic text-ink">“{t("landing.listen.quote")}”</blockquote>
      <div aria-hidden className="mt-4 flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-rose text-white">
          <Play className="size-3.5 translate-x-px fill-current" />
        </span>
        <Waveform seed="escucha-con-calma" bars={40} progress={0.3} className="h-6 flex-1" />
      </div>
      <figcaption className="mt-2 text-[0.75rem] text-ink-soft">{t("landing.listen.sampleLabel")}</figcaption>
    </figure>
  );
}

/**
 * "Escucha con calma": what an opened dedication looks like. The example is labelled as one.
 * On a phone the order is title, text, record, card (the card over the record); from 768px the record is
 * on the left and the text on the right. The text column is `display: contents` on a phone so that its
 * parts can be ordered around the record.
 */
function Listen() {
  const { t } = useTranslation();
  return (
    <section className="bg-blush">
      <div className="mx-auto grid max-w-[1304px] items-center gap-x-12 px-5 py-16 sm:px-8 md:grid-cols-2 md:py-20">
        <div
          aria-hidden
          className="relative order-3 mt-8 flex items-center max-md:w-[112%] md:order-none md:mx-auto md:mt-0 md:w-full md:max-w-xl"
        >
          <SunsetCover className="relative z-10 w-[64%] rounded-xl shadow-card" />
          <Vinyl className="-ml-[16%] w-[60%]" />
        </div>
        <div className="contents md:block">
          <h2 className="order-1 text-[2.2rem] leading-tight font-extrabold text-ink sm:text-[3.2rem]">
            {t("landing.listen.titleLead")} <em className="text-rose">{t("landing.listen.titleAccent")}</em>
          </h2>
          <p className="order-2 mt-3 max-w-md text-ink-soft">{t("landing.listen.text")}</p>
          <SampleDedication className="relative z-10 order-4 -mt-10 rounded-[20px] bg-white p-5 shadow-soft md:mt-7" />
        </div>
      </div>
    </section>
  );
}

export { Listen, SampleDedication };
