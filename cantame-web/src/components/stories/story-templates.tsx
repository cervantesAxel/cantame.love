import { forwardRef } from "react";
import { useTranslation } from "react-i18next";
import { CoverArt } from "@/components/vinyl/cover-art";
import { HorizonDisc } from "@/components/vinyl/horizon-disc";
import { senderLabel } from "@/lib/dedication";
import { formatDate } from "@/lib/time";
import { quoteFontSize, STORY_HEIGHT, STORY_WIDTH, storyDay, storyListItems, type StoryKind } from "@/lib/story";
import type { Dedication } from "@/types/dedication";

type StoryProps = {
  kind: StoryKind;
  ownerName: string;
  /** The dedication picked in the player (disc and message stories) */
  dedication?: Dedication;
  /** Everything the owner has, for the list */
  dedications: Dedication[];
  opensAt: string;
  /** The public link of the serenade, for the invitation */
  url: string;
};

/** Brand on top of every story: the logo word on the left, whose serenade (or mariachi) it is on the right */
function Header({ ownerName, light = false, label }: { ownerName: string; light?: boolean; label?: string }) {
  const { t } = useTranslation();
  return (
    <div className="flex items-baseline justify-between" style={{ padding: "96px 80px 0" }}>
      <span className={`font-display font-extrabold italic ${light ? "text-white" : "text-plum"}`} style={{ fontSize: 68 }}>
        Cántame
      </span>
      <span className={light ? "text-white" : "text-ink-soft"} style={{ fontSize: 30 }}>
        {label ?? t("stories.serenadeOf", { name: ownerName })}
      </span>
    </div>
  );
}

const COVER_CLASSES = {
  200: "size-[200px] rounded-[28px]",
  170: "size-[170px] rounded-[26px]",
} as const;

function Cover({ dedication, size }: { dedication: Dedication; size: keyof typeof COVER_CLASSES }) {
  return (
    <CoverArt
      seed={dedication.song.externalId}
      src={dedication.song.thumbnailUrl ?? undefined}
      crossOrigin="anonymous"
      resolution={400}
      className={`shrink-0 ${COVER_CLASSES[size]}`}
    />
  );
}

function DiscStory({ ownerName, dedication }: Pick<StoryProps, "ownerName" | "dedication">) {
  const { t } = useTranslation();
  if (!dedication) return null;
  return (
    <div className="relative size-full bg-paper">
      <Header ownerName={ownerName} />
      <div style={{ padding: "150px 80px 0" }}>
        <p className="font-display font-extrabold text-ink" style={{ fontSize: 118, lineHeight: 1.05 }}>
          {t("stories.disc.lead")}
        </p>
        <p className="font-display font-extrabold text-rose italic" style={{ fontSize: 118, lineHeight: 1.05 }}>
          {t("stories.disc.accent")}
        </p>
      </div>

      <div className="absolute bg-plum" style={{ left: 0, right: 0, bottom: 0, height: 730 }} />
      {/* The drawing hangs HORIZON_OVERHANG of its height below the horizon, over the plum panel */}
      <div className="absolute" style={{ left: 30, width: 1020, bottom: 730 }}>
        <HorizonDisc className="block w-full translate-y-[23.7%]" />
      </div>
      <div className="absolute text-white" style={{ left: 80, right: 80, bottom: 90 }}>
        <p className="font-display font-extrabold" style={{ fontSize: 76, lineHeight: 1.1 }}>
          {dedication.song.title}
        </p>
        <p className="text-mist" style={{ fontSize: 36, marginTop: 10 }}>
          {dedication.song.artist}
        </p>
        <p className="text-peach" style={{ fontSize: 34, marginTop: 36, fontWeight: 600 }}>
          {senderLabel(dedication, t)}
        </p>
      </div>
    </div>
  );
}

/** Before the opening: asks people to dedicate a song. Only public things are on it: the name, the link and the date. */
function InviteStory({ ownerName, url, opensAt }: Pick<StoryProps, "ownerName" | "url" | "opensAt">) {
  const { t } = useTranslation();
  const shown = url.replace(/^https?:\/\//, "");
  return (
    <div className="relative size-full bg-paper">
      <Header ownerName={ownerName} />
      <div style={{ padding: "150px 80px 0" }}>
        <p className="font-display font-extrabold text-ink" style={{ fontSize: 118, lineHeight: 1.05 }}>
          {t("stories.invite.lead")}
        </p>
        <p className="font-display font-extrabold text-rose italic" style={{ fontSize: 118, lineHeight: 1.05 }}>
          {t("stories.invite.accent")}
        </p>
      </div>

      <div className="absolute bg-plum" style={{ left: 0, right: 0, bottom: 0, height: 730 }} />
      <div className="absolute" style={{ left: 30, width: 1020, bottom: 730 }}>
        <HorizonDisc className="block w-full translate-y-[23.7%]" />
      </div>
      <div className="absolute text-white" style={{ left: 80, right: 80, bottom: 90 }}>
        <p className="font-display font-extrabold" style={{ fontSize: 70, lineHeight: 1.1 }}>
          {t("stories.invite.cta")}
        </p>
        <p
          className="truncate rounded-full bg-peach font-bold text-plum"
          style={{ fontSize: shown.length > 38 ? 30 : 38, marginTop: 36, padding: "26px 44px" }}
        >
          {shown}
        </p>
        <p className="text-mist" style={{ fontSize: 34, marginTop: 30 }}>
          {t("stories.invite.opens", { date: formatDate(opensAt) })}
        </p>
      </div>
    </div>
  );
}

function MessageStory({ ownerName, dedication }: Pick<StoryProps, "ownerName" | "dedication">) {
  const { t } = useTranslation();
  if (!dedication) return null;
  const message = dedication.message?.trim() ?? "";
  return (
    <div className="relative size-full bg-rose text-white">
      <Header ownerName={ownerName} light />
      <blockquote
        className="font-display font-extrabold"
        style={{ padding: "0 80px", marginTop: 260, fontSize: quoteFontSize(message), lineHeight: 1.12 }}
      >
        “{message}”
      </blockquote>
      <div className="absolute flex items-center" style={{ left: 80, right: 80, bottom: 120, gap: 36 }}>
        <Cover dedication={dedication} size={200} />
        <div className="min-w-0">
          <p className="font-bold" style={{ fontSize: 46, lineHeight: 1.15 }}>
            {dedication.song.title}
          </p>
          <p className="text-peach-soft" style={{ fontSize: 32, marginTop: 6 }}>
            {dedication.song.artist}
          </p>
          <p style={{ fontSize: 32, marginTop: 14, fontWeight: 600 }}>{senderLabel(dedication, t)}</p>
        </div>
      </div>
    </div>
  );
}

function ListStory({ ownerName, dedications, opensAt }: Pick<StoryProps, "ownerName" | "dedications" | "opensAt">) {
  const { t } = useTranslation();
  const items = storyListItems(dedications);
  return (
    <div className="relative size-full bg-plum text-white">
      <Header ownerName={ownerName} light />
      <p className="font-display font-extrabold" style={{ padding: "0 80px", marginTop: 170, fontSize: 112, lineHeight: 1.1 }}>
        {t("stories.list.lead")} <em className="text-peach">{t("stories.list.accent", { day: storyDay(opensAt) })}</em>
      </p>
      <ul style={{ padding: "0 80px", marginTop: 90, display: "grid", gap: 48 }}>
        {items.map((dedication) => (
          <li key={dedication.id} className="flex items-center" style={{ gap: 40 }}>
            <Cover dedication={dedication} size={170} />
            <div className="min-w-0">
              <p className="truncate font-bold" style={{ fontSize: 50, lineHeight: 1.15 }}>
                {dedication.song.title}
              </p>
              <p className="truncate text-mist" style={{ fontSize: 34, marginTop: 6 }}>
                {senderLabel(dedication, t)}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <p className="absolute text-peach-soft" style={{ left: 80, bottom: 100, fontSize: 36 }}>
        corazonmio.love
      </p>
    </div>
  );
}

/** One story at its real size, 1080×1920. The dialog shows it scaled down and exports it as it is. */
const Story = forwardRef<HTMLDivElement, StoryProps>(function Story({ kind, ownerName, dedication, dedications, opensAt, url }, ref) {
  return (
    <div ref={ref} className="overflow-hidden font-sans" style={{ width: STORY_WIDTH, height: STORY_HEIGHT }}>
      {kind === "invite" && <InviteStory ownerName={ownerName} url={url} opensAt={opensAt} />}
      {kind === "disc" && <DiscStory ownerName={ownerName} dedication={dedication} />}
      {kind === "message" && <MessageStory ownerName={ownerName} dedication={dedication} />}
      {kind === "list" && <ListStory ownerName={ownerName} dedications={dedications} opensAt={opensAt} />}
    </div>
  );
});

export { Header, Story };
