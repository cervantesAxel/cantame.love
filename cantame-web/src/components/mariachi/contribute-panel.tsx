import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { SongSearch } from "@/components/song/song-search";
import useContributeToPortrait from "@/hooks/mutations/portrait/use-contribute-to-portrait";
import { describeError } from "@/lib/error-message";
import { SONGS_PER_DEVICE_LIMIT } from "@/lib/mariachi";

/** What a visitor does on the public page: pick songs that remind them of the owner */
function ContributePanel({
  slug,
  ownerName,
  youContributed,
  hidden = false,
}: {
  slug: string;
  ownerName: string;
  youContributed: boolean;
  /** The owner shows neither mariachi: the visitor will not see the result, and is told so */
  hidden?: boolean;
}) {
  const { t } = useTranslation();
  const contribute = useContributeToPortrait(slug);
  const [sent, setSent] = useState<ReadonlySet<string>>(new Set());
  const [busyId, setBusyId] = useState<string | null>(null);

  function pick(externalId: string) {
    setBusyId(externalId);
    contribute.mutate(externalId, {
      onSuccess: () => setSent((previous) => new Set(previous).add(externalId)),
      onError: (error) => toast.error(describeError(error, t)),
      onSettled: () => setBusyId(null),
    });
  }

  return (
    <section className="space-y-5 rounded-[28px] bg-paper p-5 sm:p-7">
      {youContributed && (
        <div role="status" className="rounded-2xl bg-blush px-4 py-3 text-rose">
          <p className="font-bold">{t("mariachi.public.thanks", { owner: ownerName })}</p>
          <p className="text-sm">{hidden ? t("mariachi.public.thanksHidden", { owner: ownerName }) : t("mariachi.public.thanksMore")}</p>
        </div>
      )}
      <div>
        <h2 className="font-display text-2xl font-bold text-ink">{t("mariachi.public.pick", { owner: ownerName })}</h2>
        <p className="mt-1 text-[0.92rem] text-ink-soft">{t("mariachi.public.pickHint", { max: SONGS_PER_DEVICE_LIMIT })}</p>
      </div>
      <SongSearch
        onSelect={(song) => pick(song.externalId)}
        clearOnSelect
        taken={sent}
        busyId={busyId}
        actionLabel={t("mariachi.public.send")}
        takenLabel={t("mariachi.public.sent")}
      />
    </section>
  );
}

export { ContributePanel };
