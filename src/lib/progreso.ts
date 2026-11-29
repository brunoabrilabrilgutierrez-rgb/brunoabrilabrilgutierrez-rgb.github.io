import type {
  CatalogoSerie,
  EpisodioSerie,
  TemporadaSerie,
} from "../data/serie";
import type { ProgressData } from "../store/progreso";

export function isValidSeenAt(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

export function markThroughEpisode(
  catalog: CatalogoSerie,
  progress: ProgressData,
  episodeId: string,
  seenAt = new Date().toISOString(),
): ProgressData {
  const ordered = catalog.temporadas.flatMap((season) => season.episodios);
  const targetIndex = ordered.findIndex((episode) => episode.id === episodeId);
  if (targetIndex < 0) return progress;
  const episodes = { ...progress.episodes };
  for (const episode of ordered.slice(0, targetIndex + 1)) {
    episodes[episode.id] = {
      ...episodes[episode.id],
      seenAt: episodes[episode.id]?.seenAt ?? seenAt,
    };
  }
  return { ...progress, episodes };
}

export function markEpisode(
  progress: ProgressData,
  episodeId: string,
  seen = true,
): ProgressData {
  const episodes = { ...progress.episodes };
  if (seen)
    episodes[episodeId] = {
      ...episodes[episodeId],
      seenAt: new Date().toISOString(),
    };
  else delete episodes[episodeId];
  return { ...progress, episodes };
}

export function getSeenEpisodeCount(
  catalog: CatalogoSerie,
  progress: ProgressData,
): number {
  return catalog.temporadas.reduce(
    (count, season) =>
      count +
      season.episodios.filter((episode) =>
        isValidSeenAt(progress.episodes[episode.id]?.seenAt),
      ).length,
    0,
  );
}

export function getEpisodeSeenDates(
  catalog: CatalogoSerie,
  progress: ProgressData,
): string[] {
  return catalog.temporadas.flatMap((season) =>
    season.episodios.flatMap((episode) => {
      const seenAt = progress.episodes[episode.id]?.seenAt;
      return isValidSeenAt(seenAt) ? [seenAt] : [];
    }),
  );
}

export function getRecentEpisodes(
  catalog: CatalogoSerie,
  progress: ProgressData,
  limit = 5,
): { episode: EpisodioSerie; season: TemporadaSerie; seenAt: string }[] {
  return catalog.temporadas
    .flatMap((season) =>
      season.episodios.flatMap((episode) => {
        const seenAt = progress.episodes[episode.id]?.seenAt;
        return isValidSeenAt(seenAt) ? [{ episode, season, seenAt }] : [];
      }),
    )
    .sort(
      (first, second) => Date.parse(second.seenAt) - Date.parse(first.seenAt),
    )
    .slice(0, Math.max(0, Math.floor(limit)));
}

export function getSeenMovieCount(
  catalog: CatalogoSerie,
  progress: ProgressData,
): number {
  return catalog.peliculas.filter((movie) =>
    isValidSeenAt(progress.movies[movie.id]?.seenAt),
  ).length;
}

export function getSeenSpecialCount(
  catalog: CatalogoSerie,
  progress: ProgressData,
): number {
  return catalog.especiales.filter((special) =>
    isValidSeenAt(progress.specials[special.id]?.seenAt),
  ).length;
}

export function getProgressPercentage(
  catalog: CatalogoSerie,
  progress: ProgressData,
): number {
  const episodeTotal = catalog.temporadas.reduce(
    (count, season) => count + season.episodios.length,
    0,
  );
  const seenExtras =
    (progress.includeMovies ? getSeenMovieCount(catalog, progress) : 0) +
    (progress.includeSpecials ? getSeenSpecialCount(catalog, progress) : 0);
  const total =
    episodeTotal +
    (progress.includeMovies ? catalog.peliculas.length : 0) +
    (progress.includeSpecials ? catalog.especiales.length : 0);
  const seen = getSeenEpisodeCount(catalog, progress) + seenExtras;
  return total === 0 ? 0 : Math.round((seen / total) * 100);
}

export function getViewedMinutes(
  catalog: CatalogoSerie,
  progress: ProgressData,
): number {
  return catalog.temporadas.reduce(
    (total, season) =>
      total +
      season.episodios.reduce(
        (minutes, episode) =>
          minutes +
          (isValidSeenAt(progress.episodes[episode.id]?.seenAt)
            ? episode.duracion || season.duracionMedia
            : 0),
        0,
      ),
    0,
  );
}

export function getCompletedSeasonCount(
  catalog: CatalogoSerie,
  progress: ProgressData,
): number {
  return catalog.temporadas.filter(
    (season) =>
      season.episodios.length > 0 &&
      season.episodios.every((episode) =>
        isValidSeenAt(progress.episodes[episode.id]?.seenAt),
      ),
  ).length;
}

export function getRemainingMinutes(
  catalog: CatalogoSerie,
  progress: ProgressData,
  seasonId?: string,
): number {
  const seasons = seasonId
    ? catalog.temporadas.filter((season) => season.id === seasonId)
    : catalog.temporadas;
  return seasons.reduce(
    (total, season) =>
      total +
      season.episodios.reduce(
        (minutes, episode) =>
          minutes +
          (isValidSeenAt(progress.episodes[episode.id]?.seenAt)
            ? 0
            : episode.duracion || season.duracionMedia),
        0,
      ),
    0,
  );
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours} h ${remainingMinutes} min`;
}

export function getStreak(
  seenDates: string[],
  today = new Date(),
): {
  current: number;
  best: number;
} {
  const dates = new Set(
    seenDates
      .filter((value) => Number.isFinite(Date.parse(value)))
      .map((value) => new Date(value).toISOString().slice(0, 10)),
  );
  if (dates.size === 0) return { current: 0, best: 0 };

  let best = 0;
  let run = 0;
  const sorted = [...dates].sort();
  let previous: Date | null = null;
  for (const date of sorted) {
    const current = new Date(`${date}T00:00:00Z`);
    if (previous) {
      const difference = (current.getTime() - previous.getTime()) / 86_400_000;
      run = difference === 1 ? run + 1 : 1;
    } else {
      run = 1;
    }
    best = Math.max(best, run);
    previous = current;
  }

  let current = 0;
  const cursor = new Date(today);
  cursor.setUTCHours(0, 0, 0, 0);
  while (dates.has(cursor.toISOString().slice(0, 10))) {
    current += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return { current, best };
}

export function getNextEpisode(
  catalog: CatalogoSerie,
  progress: ProgressData,
): EpisodioSerie | undefined {
  return catalog.temporadas
    .flatMap((season) => season.episodios)
    .find((episode) => !isValidSeenAt(progress.episodes[episode.id]?.seenAt));
}

export function getSeasonProgress(
  season: TemporadaSerie,
  progress: ProgressData,
): number {
  const seen = season.episodios.filter((episode) =>
    isValidSeenAt(progress.episodes[episode.id]?.seenAt),
  ).length;
  return season.episodios.length === 0
    ? 0
    : Math.round((seen / season.episodios.length) * 100);
}
