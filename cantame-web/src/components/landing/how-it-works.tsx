import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";

const STEPS = ["create", "share", "open"] as const;

function HowItWorks() {
  const { t } = useTranslation();
  return (
    <section id="como-funciona" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8">
      <Badge variant="eyebrow">{t("landing.how.eyebrow")}</Badge>
      <h2 className="mt-5 max-w-xl text-4xl leading-tight font-bold text-ink-900 sm:text-5xl">{t("landing.how.title")}</h2>

      <ol className="mt-12 grid gap-6 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step} className="rounded-[1.75rem] bg-white p-7 shadow-soft">
            <span className="flex size-10 items-center justify-center rounded-full bg-rose-500 font-display text-lg font-bold text-white">
              {index + 1}
            </span>
            <h3 className="mt-5 font-display text-xl font-bold text-ink-900">{t(`landing.how.steps.${step}.title`)}</h3>
            <p className="mt-2 leading-relaxed text-ink-500">{t(`landing.how.steps.${step}.text`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export { HowItWorks };
