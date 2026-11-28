import type { EpisodioSerie } from "../data/serie";
import type { SeriesEdition } from "./edition";

export function getVisibleEpisodeCount(
  seasonNumber: number,
  episodeCount: number,
  edition: SeriesEdition,
): number {
  if (seasonNumber === 1 && edition === "occidental") return 52;
  if (seasonNumber === 1 && edition === "oriental")
    return Math.max(82, episodeCount);
  return episodeCount;
}

export function getEditionEpisodes(
  seasonNumber: number,
  episodes: EpisodioSerie[],
  edition: SeriesEdition,
): EpisodioSerie[] {
  const count = getVisibleEpisodeCount(seasonNumber, episodes.length, edition);
  return episodes.slice(0, count);
}
