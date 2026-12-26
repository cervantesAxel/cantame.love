import { useTranslation } from "react-i18next";
import { cn } from "@/lib/cn";
import type { PortraitVisibility } from "@/types/portrait";

const OPTIONS: PortraitVisibility[] = ["NONE", "SELF", "OTHERS", "BOTH"];

type VisibilityPickerProps = {
  value: PortraitVisibility;
  onChange: (visibility: PortraitVisibility) => void;
  disabled?: boolean;
  /** Inside another card: no card of its own, and a smaller heading */
  embedded?: boolean;
};

/** What a visitor of the link may read. A choice among four, like the radio buttons they are. */
function VisibilityPicker({ value, onChange, disabled = false, embedded = false }: VisibilityPickerProps) {
  const { t } = useTranslation();
  return (
    <section className={cn("space-y-4", !embedded && "rounded-[28px] bg-paper p-5 sm:p-7")}>
      <div>
        <h3 id="visibility-title" className={cn("font-display font-bold text-ink", embedded ? "text-xl" : "text-2xl")}>
          {t("mariachi.builder.visibility.title")}
        </h3>
        <p className="mt-1 text-[0.92rem] text-ink-soft">{t("mariachi.builder.visibility.text")}</p>
      </div>
      <div role="radiogroup" aria-labelledby="visibility-title" className="grid gap-2 sm:grid-cols-2">
        {OPTIONS.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={option === value}
            disabled={disabled}
            onClick={() => option !== value && onChange(option)}
            className={cn(
              "min-h-11 rounded-2xl border px-4 py-3 text-left outline-none transition focus-visible:ring-4 focus-visible:ring-rose/40 disabled:opacity-60",
              option === value ? "border-rose bg-white text-ink shadow-soft" : "border-plum/15 text-ink-soft hover:bg-white",
            )}
          >
            <span className="block font-bold text-ink">{t(`mariachi.builder.visibility.${option}.label`)}</span>
            <span className="mt-0.5 block text-sm">{t(`mariachi.builder.visibility.${option}.text`)}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export { VisibilityPicker };
