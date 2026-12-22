import { Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import useCreateSerenade from "@/hooks/mutations/use-create-serenade";
import { describeError } from "@/lib/error-message";

function CreateSerenadeCard() {
  const { t } = useTranslation();
  const create = useCreateSerenade();
  return (
    <section className="rounded-[2rem] bg-white p-8 text-center shadow-card sm:p-12">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-blush-100 text-rose-500">
        <Sparkles className="size-6" />
      </span>
      <h2 className="mt-5 font-display text-3xl font-bold text-ink-900">{t("dashboard.create.title")}</h2>
      <p className="mx-auto mt-2 max-w-md text-ink-500">{t("dashboard.create.text")}</p>
      <Button
        className="mt-7"
        variant="rose"
        size="lg"
        disabled={create.isPending}
        onClick={() => create.mutate(undefined, { onError: (error) => toast.error(describeError(error, t)) })}
      >
        {create.isPending && <Spinner />}
        {t("dashboard.create.cta")}
      </Button>
    </section>
  );
}

export { CreateSerenadeCard };
