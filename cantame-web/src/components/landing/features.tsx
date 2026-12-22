import { Disc3, Gift, MessageCircleHeart, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

const FEATURES: Array<{ key: "dedicate" | "listen" | "surprise"; icon: LucideIcon }> = [
  { key: "dedicate", icon: Disc3 },
  { key: "listen", icon: MessageCircleHeart },
  { key: "surprise", icon: Gift },
];

function Features() {
  const { t } = useTranslation();
  return (
    <section className="border-y border-ink-800/5 bg-cream-50/80">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-3">
        {FEATURES.map(({ key, icon: Icon }) => (
          <div key={key} className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-blush-100 text-rose-500">
              <Icon className="size-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-ink-900">{t(`landing.features.${key}.title`)}</h2>
              <p className="mt-1 text-[0.95rem] leading-relaxed text-ink-500">{t(`landing.features.${key}.text`)}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export { Features };
