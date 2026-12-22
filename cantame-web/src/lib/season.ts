import type { Season, SeasonPhase } from "@/types/season";

export function seasonPhase(season: Season, now: number): SeasonPhase {
  if (now < Date.parse(season.startsAt)) return "upcoming";
  if (now < Date.parse(season.receivingEndsAt)) return "receiving";
  if (now < Date.parse(season.opensAt)) return "preparing";
  return "opened";
}

/** The next instant at which the season changes phase, or null once it has opened */
export function nextPhaseChange(season: Season, now: number): string | null {
  switch (seasonPhase(season, now)) {
    case "upcoming":
      return season.startsAt;
    case "receiving":
      return season.receivingEndsAt;
    case "preparing":
      return season.opensAt;
    case "opened":
      return null;
  }
}
