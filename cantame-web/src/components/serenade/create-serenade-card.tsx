import { Trans, useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { SealedBox } from "@/components/vinyl/sealed-box";
import useCreateSerenade from "@/hooks/mutations/use-create-serenade";
import { describeError } from "@/lib/error-message";
import { formatDate } from "@/lib/time";
import type { Season } from "@/types/season";

/** First time in the season: the empty crate and the button that creates the serenade */
function CreateSerenadeCard({ season }: { season: Season }) {
  const { t } = useTranslation();
  const create = useCreateSerenade();
  const date = formatDate(season.opensAt);

  return (
    <section className="bg-paper">
      <div className="mx-auto grid max-w-[1304px] items-center gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
        <div className="animate-rise">
          <h1 className="text-[2.6rem] leading-[1.05] font-extrabold text-ink sm:text-[3.4rem]">
            <Trans i18nKey="dashboard.create.heading" components={{ em: <em className="text-rose" /> }} />
          </h1>
          <p className="mt-4 max-w-lg text-ink-soft">{t("dashboard.create.text", { date })}</p>
          <Button
            className="mt-8"
            disabled={create.isPending}
            onClick={() => create.mutate(undefined, { onError: (error) => toast.error(describeError(error, t)) })}
          >
            {create.isPending && <Spinner />}
            {t("dashboard.create.cta")}
          </Button>
        </div>
        <SealedBox count={0} opensOn={date} />
      </div>
    </section>
  );
}

export { CreateSerenadeCard };
