import { type ErrorComponentProps, useRouter } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { describeError } from "@/lib/error-message";
import { Notice } from "./notice";
import { PageShell } from "./page-shell";

/** What a page shows when its data could not be loaded: a message in Spanish and a way to try again */
function RouteError({ error, reset }: ErrorComponentProps) {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <PageShell>
      <Notice
        title={t("common.errorTitle")}
        action={
          <Button
            onClick={() => {
              reset();
              void router.invalidate();
            }}
          >
            {t("common.retry")}
          </Button>
        }
      >
        {describeError(error, t)}
      </Notice>
    </PageShell>
  );
}

export { RouteError };
