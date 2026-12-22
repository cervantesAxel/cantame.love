import { useTranslation } from "react-i18next";
import { formatDate } from "@/lib/time";
import type { Serenade } from "@/types/serenade";
import { StatusBadge } from "./status-badge";

function SerenadeSummary({ serenade }: { serenade: Serenade }) {
  const { t } = useTranslation();
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-[1.75rem] bg-white p-5 shadow-soft">
      <div className="min-w-0">
        <p className="truncate font-display text-xl font-bold text-ink-900">{serenade.title ?? t("serenade.untitled")}</p>
        <p className="text-sm text-ink-500">
          {t("history.created", { date: formatDate(serenade.createdAt) })} · {t("history.opens", { date: formatDate(serenade.season.opensAt) })}
        </p>
      </div>
      <StatusBadge status={serenade.status} />
    </li>
  );
}

export { SerenadeSummary };
