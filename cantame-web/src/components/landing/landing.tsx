import useSeasonPhase from "@/hooks/use-season-phase";
import { Hero } from "./hero";
import { Listen } from "./listen";
import { MariachiBand } from "./mariachi-band";
import { MariachiSteps } from "./mariachi-steps";
import { SeasonBand } from "./season-band";
import { SerenadeStory } from "./serenade-story";
import { Steps } from "./steps";

/**
 * The landing sells what can be done today. While the season receives, that is the serenade, and the mariachi comes
 * last; the rest of the year it is the mariachi, which is always open, and the serenade is told after it.
 */
function Landing() {
  const { phase } = useSeasonPhase();

  if (phase === "receiving") {
    return (
      <>
        <Hero variant="serenade" />
        <SeasonBand />
        <Steps />
        <Listen />
        <MariachiBand />
      </>
    );
  }
  return (
    <>
      <Hero variant="mariachi" />
      <SeasonBand />
      <MariachiSteps />
      <SerenadeStory />
    </>
  );
}

export { Landing };
