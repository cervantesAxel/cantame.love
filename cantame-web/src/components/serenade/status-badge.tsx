import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import type { SerenadeStatus } from "@/types/serenade";

const VARIANT = { RECEIVING: "rose", PREPARING: "lilac", CLOSED: "ink" } as const;

function StatusBadge({ status }: { status: SerenadeStatus }) {
  const { t } = useTranslation();
  return <Badge variant={VARIANT[status]}>{t(`serenade.status.${status}`)}</Badge>;
}

export { StatusBadge };
