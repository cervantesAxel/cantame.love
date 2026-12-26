import { forwardRef } from "react";
import { useTranslation } from "react-i18next";
import { Header } from "@/components/stories/story-templates";
import { HorizonDisc } from "@/components/vinyl/horizon-disc";
import { STORY_HEIGHT, STORY_WIDTH } from "@/lib/story";
import type { Look } from "@/types/portrait";
import { MariachiFigure } from "./mariachi-figure";

type PortraitStoryProps = {
  ownerName: string;
  /** The public link of the mariachi */
  url: string;
  /** Made-up figures that stand in the picture. The owner's own never goes in: it is the surprise. */
  crowd: Look[];
};

/* The middle one is the biggest and the ones at its sides stand a little behind it */
const WIDTHS = [330, 430, 330];

/**
 * The invitation to send songs for the mariachi, at its real size (1080×1920). It carries only public things (the name
 * and the link) and a crowd of made-up figures, so nothing of what the owner built or was sent can leak into it.
 */
const PortraitStory = forwardRef<HTMLDivElement, PortraitStoryProps>(function PortraitStory({ ownerName, url, crowd }, ref) {
  const { t } = useTranslation();
  const shown = url.replace(/^https?:\/\//, "");
  return (
    <div ref={ref} className="overflow-hidden font-sans" style={{ width: STORY_WIDTH, height: STORY_HEIGHT }}>
      <div className="relative size-full bg-paper">
        <Header ownerName={ownerName} label={t("stories.portrait.of", { name: ownerName })} />
        <div style={{ padding: "150px 80px 0" }}>
          <p className="font-display font-extrabold whitespace-nowrap text-ink" style={{ fontSize: 100, lineHeight: 1.08 }}>
            {t("stories.portrait.lead")}
          </p>
          <p className="font-display font-extrabold whitespace-nowrap text-rose italic" style={{ fontSize: 100, lineHeight: 1.08 }}>
            {t("stories.portrait.accent")}
          </p>
        </div>
        <div className="absolute bg-plum" style={{ left: 0, right: 0, bottom: 0, height: 730 }} />
        <div className="absolute" style={{ left: 30, width: 1020, bottom: 730 }}>
          <HorizonDisc className="block w-full translate-y-[23.7%]" />
        </div>
        <div className="absolute flex items-end justify-center" style={{ left: 10, right: 10, bottom: 730 - 6, gap: -30 }}>
          {crowd.slice(0, WIDTHS.length).map((look, index) => (
            <div key={index} style={{ width: WIDTHS[index], marginLeft: index === 0 ? 0 : -36, zIndex: index === 1 ? 1 : 0 }}>
              <MariachiFigure look={look} />
            </div>
          ))}
        </div>
        <div className="absolute text-white" style={{ left: 80, right: 80, bottom: 90 }}>
          <p className="font-display font-extrabold" style={{ fontSize: 70, lineHeight: 1.1 }}>
            {t("stories.portrait.cta")}
          </p>
          <p
            className="truncate rounded-full bg-peach font-bold text-plum"
            style={{ fontSize: shown.length > 38 ? 30 : 38, marginTop: 36, padding: "26px 44px" }}
          >
            {shown}
          </p>
          <p className="text-mist" style={{ fontSize: 34, marginTop: 30 }}>
            {t("stories.portrait.hint")}
          </p>
        </div>
      </div>
    </div>
  );
});

export { PortraitStory };
