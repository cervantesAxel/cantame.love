import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { HEART_SITE_URL } from "@/lib/env";

/** Where people send their requests. Optional: without it the notice points to corazonmio.love */
const PRIVACY_EMAIL = (import.meta.env.VITE_PRIVACY_EMAIL as string | undefined)?.trim() || undefined;

/** Order of the sections on the page. Their texts live in i18n under privacy.sections.<id> */
const SECTIONS = ["who", "data", "purpose", "visibility", "third", "cookies", "retention", "security", "rights", "changes"] as const;

type Group = { heading: string; items: string[] };

function List({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-rose">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** The privacy notice: a plain page, in the order of what a person wants to know */
function PrivacyNotice() {
  const { t } = useTranslation();
  const list = (key: string) => t(key, { returnObjects: true, defaultValue: [] }) as unknown as string[];

  return (
    <article className="text-ink-soft">
      <header>
        <Badge variant="eyebrow">{t("privacy.eyebrow")}</Badge>
        <h1 className="mt-5 text-4xl leading-tight font-bold text-ink sm:text-5xl">{t("privacy.title")}</h1>
        <p className="mt-2 text-sm">{t("privacy.updated")}</p>
        <p className="mt-6 text-lg leading-relaxed">{t("privacy.intro")}</p>
      </header>

      {SECTIONS.map((id) => {
        const base = `privacy.sections.${id}`;
        const paragraphs = list(`${base}.paragraphs`);
        const items = list(`${base}.items`);
        const closing = list(`${base}.closing`);
        const groups = t(`${base}.groups`, { returnObjects: true, defaultValue: [] }) as unknown as Group[];
        return (
          <section key={id} aria-labelledby={`privacy-${id}`} className="mt-10">
            <h2 id={`privacy-${id}`} className="font-display text-2xl font-bold text-ink">
              {t(`${base}.title`)}
            </h2>
            <div className="mt-3 leading-relaxed">
              {paragraphs.map((text) => (
                <p key={text}>{text}</p>
              ))}
              {groups.map((group) => (
                <div key={group.heading} className="mt-5 first:mt-0">
                  <h3 className="font-bold text-ink">{group.heading}</h3>
                  <List items={group.items} />
                </div>
              ))}
              {items.length > 0 && <List items={items} />}
              {closing.map((text) => (
                <p key={text} className="mt-4">
                  {text}
                </p>
              ))}
              {id === "rights" && (
                <p className="mt-4 font-semibold text-ink">
                  {PRIVACY_EMAIL ? (
                    <>
                      {t("privacy.contact.lead")}{" "}
                      <a className="text-rose underline underline-offset-4" href={`mailto:${PRIVACY_EMAIL}`}>
                        {PRIVACY_EMAIL}
                      </a>
                      .
                    </>
                  ) : (
                    <>
                      {t("privacy.contact.fallback")}{" "}
                      <a className="text-rose underline underline-offset-4" href={HEART_SITE_URL}>
                        corazonmio.love
                      </a>
                      .
                    </>
                  )}
                </p>
              )}
            </div>
          </section>
        );
      })}
    </article>
  );
}

export { PrivacyNotice };
