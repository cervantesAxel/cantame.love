import { forwardRef } from "react";
import { useTranslation } from "react-i18next";
import { Header } from "@/components/stories/story-templates";
import { HorizonDisc } from "@/components/vinyl/horizon-disc";
import { STORY_HEIGHT, STORY_WIDTH } from "@/lib/story";
import type { Look } from "@/types/portrait";
import { MariachiFigure } from "./mariachi-figure";

/** What a finished mariachi has to show: its two frozen figures and how many songs dressed each */
export type PortraitResult = {
  self: Look | null;
  others: Look | null;
  selfSongs: number;
  othersSongs: number;
};

type PortraitResultStoryProps = {
  ownerName: string;
  /** The public link of the mariachi */
  url: string;
  result: PortraitResult;
};

/**
 * "This is how it turned out": the two figures side by side, mine and what they think of me, at the real size of a
 * story (1080×1920). The owner chooses to post it, so it shows both even if the link keeps one of them hidden.
 */
const PortraitResultStory = forwardRef<HTMLDivElement, PortraitResultStoryProps>(function PortraitResultStory({ ownerName, url, result }, ref) {
  const { t } = useTranslation();
  const shown = url.replace(/^https?:\/\//, "");
  const sides = [
    { key: "mine", look: result.self, songs: result.selfSongs },
    { key: "others", look: result.others, songs: result.othersSongs },
  ] as const;
  return (
    <div ref={ref} className="overflow-hidden font-sans" style={{ width: STORY_WIDTH, height: STORY_HEIGHT }}>
      <div className="relative size-full bg-paper">
        <Header ownerName={ownerName} label={t("stories.portraitResult.of", { name: ownerName })} />
        <div style={{ padding: "150px 80px 0" }}>
          <p className="font-display font-extrabold whitespace-nowrap text-ink" style={{ fontSize: 100, lineHeight: 1.08 }}>
            {t("stories.portraitResult.lead")}
          </p>
          <p className="font-display font-extrabold whitespace-nowrap text-rose italic" style={{ fontSize: 100, lineHeight: 1.08 }}>
            {t("stories.portraitResult.accent")}
          </p>
        </div>
        <div className="absolute bg-plum" style={{ left: 0, right: 0, bottom: 0, height: 730 }} />
        <div className="absolute" style={{ left: 30, width: 1020, bottom: 730 }}>
          <HorizonDisc className="block w-full translate-y-[23.7%]" />
        </div>
        <div className="absolute flex items-end justify-center" style={{ left: 20, right: 20, bottom: 730 - 6, gap: 60 }}>
          {sides.map((side) => (
            <div key={side.key} style={{ width: 410 }}>
              <MariachiFigure look={side.look} />
            </div>
          ))}
        </div>
        <div className="absolute flex justify-center text-center text-white" style={{ left: 20, right: 20, bottom: 430 }}>
          {sides.map((side) => (
            <div key={side.key} style={{ width: 470 }}>
              <p className="font-display font-extrabold" style={{ fontSize: 42, lineHeight: 1.1 }}>
                {t(`mariachi.builder.stage.${side.key}`)}
              </p>
              <p className="text-mist" style={{ fontSize: 32, marginTop: 8 }}>
                {t("mariachi.builder.stage.songs", { count: side.songs })}
              </p>
            </div>
          ))}
        </div>
        <div className="absolute text-white" style={{ left: 80, right: 80, bottom: 90 }}>
          <p className="font-display font-extrabold" style={{ fontSize: 60, lineHeight: 1.1 }}>
            {t("stories.portraitResult.cta")}
          </p>
          <p
            className="truncate rounded-full bg-peach font-bold text-plum"
            style={{ fontSize: shown.length > 38 ? 30 : 38, marginTop: 28, padding: "26px 44px" }}
          >
            {shown}
          </p>
        </div>
      </div>
    </div>
  );
});

export { PortraitResultStory };
