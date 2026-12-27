import useCurrentSeason from "@/hooks/queries/use-current-season";
import useNow from "@/hooks/use-now";
import { seasonPhase } from "@/lib/season";
import type { Season, SeasonPhase } from "@/types/season";

/** Where the season is right now. phase is null while it is unknown and when there is no season at all. */
function useSeasonPhase(): { season: Season | null | undefined; phase: SeasonPhase | null } {
  const { data: season } = useCurrentSeason();
  const now = useNow(30_000);
  return { season, phase: season ? seasonPhase(season, now) : null };
}

export default useSeasonPhase;
