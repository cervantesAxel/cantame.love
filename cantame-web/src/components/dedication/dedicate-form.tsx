import { zodResolver } from "@hookform/resolvers/zod";
import { Heart, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Trans, useTranslation } from "react-i18next";
import { toast } from "sonner";
import { z } from "zod";
import { SongPicker } from "@/components/song/song-picker";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import useCreateDedication from "@/hooks/mutations/use-create-dedication";
import { describeError } from "@/lib/error-message";
import type { SongSearchResult } from "@/types/song";

const FROM_NAME_MAX = 50;
const MESSAGE_MAX = 280;

const schema = z.object({
  fromName: z.string().max(FROM_NAME_MAX),
  message: z.string().max(MESSAGE_MAX),
});
type FormValues = z.infer<typeof schema>;

function DedicateForm({ slug, ownerName }: { slug: string; ownerName: string }) {
  const { t } = useTranslation();
  const [song, setSong] = useState<SongSearchResult | null>(null);
  const [sentSong, setSentSong] = useState<SongSearchResult | null>(null);
  const createDedication = useCreateDedication();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { fromName: "", message: "" } });
  const messageLength = watch("message").length;

  function onSubmit(values: FormValues) {
    if (!song) return;
    createDedication.mutate(
      {
        slug,
        externalId: song.externalId,
        fromName: values.fromName.trim() || undefined,
        message: values.message.trim() || undefined,
      },
      {
        onSuccess: () => {
          setSentSong(song);
          setSong(null);
          reset();
        },
        onError: (error) => toast.error(describeError(error, t)),
      },
    );
  }

  if (sentSong) {
    return (
      <div role="status" className="animate-rise rounded-[28px] bg-white p-8 text-center shadow-card">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-blush text-rose">
          <Heart className="size-6 fill-current" />
        </span>
        <h2 className="mt-5 font-display text-3xl font-bold text-ink">{t("dedicate.sent.title")}</h2>
        <p className="mx-auto mt-2 max-w-sm text-ink-soft">
          {t("dedicate.sent.text", { owner: ownerName, title: sentSong.title })}
        </p>
        <Button className="mt-7" variant="soft" onClick={() => setSentSong(null)}>
          {t("dedicate.sent.another")}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      <section aria-labelledby="step-song" className="space-y-4">
        <h2 id="step-song" className="font-display text-2xl font-bold text-ink">
          <span className="mr-2 text-rose">1.</span>
          {t("dedicate.stepSong")}
        </h2>
        <SongPicker selected={song} onSelect={setSong} />
      </section>

      <section aria-labelledby="step-message" className="space-y-4">
        <h2 id="step-message" className="font-display text-2xl font-bold text-ink">
          <span className="mr-2 text-rose">2.</span>
          {t("dedicate.stepMessage")}
        </h2>

        <div className="space-y-2">
          <label htmlFor="fromName" className="text-sm font-bold text-ink">
            {t("dedicate.fromName")}
          </label>
          <Input
            id="fromName"
            placeholder={t("dedicate.fromNamePlaceholder")}
            autoComplete="given-name"
            aria-invalid={Boolean(errors.fromName)}
            {...register("fromName")}
          />
          {errors.fromName && <p className="text-sm text-rose">{t("dedicate.tooLong", { max: FROM_NAME_MAX })}</p>}
        </div>

        <div className="space-y-2">
          <label htmlFor="message" className="text-sm font-bold text-ink">
            {t("dedicate.message")}
          </label>
          <Textarea
            id="message"
            placeholder={t("dedicate.messagePlaceholder", { owner: ownerName })}
            aria-invalid={Boolean(errors.message)}
            {...register("message")}
          />
          <p className={`text-right text-xs ${messageLength > MESSAGE_MAX ? "text-rose" : "text-ink-soft"}`}>
            {messageLength}/{MESSAGE_MAX}
          </p>
        </div>
      </section>

      <Button type="submit" className="w-full sm:w-auto" disabled={!song || createDedication.isPending}>
        {createDedication.isPending ? <Spinner /> : <Send />}
        {t("dedicate.submit")}
      </Button>
      {!song && <p className="-mt-4 text-sm text-ink-soft">{t("dedicate.pickFirst")}</p>}
      <p className="text-xs text-ink-soft">
        {/* A plain link in a new tab: the person must not lose the message they are writing */}
        <Trans
          i18nKey="dedicate.privacy"
          values={{ owner: ownerName }}
          components={{ privacyLink: <a href="/privacidad" target="_blank" rel="noopener" className="font-semibold text-rose underline underline-offset-2" /> }}
        />
      </p>
    </form>
  );
}

export { DedicateForm };
