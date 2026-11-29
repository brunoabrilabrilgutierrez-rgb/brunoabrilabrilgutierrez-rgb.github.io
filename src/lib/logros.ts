import type { CatalogoSerie } from "../data/serie";
import type { AchievementProgressState } from "../store/logros";
import type { ProgressData } from "../store/progreso";
import {
  getSeenEpisodeCount,
  getEpisodeSeenDates,
  getSeenMovieCount,
  getSeenSpecialCount,
  getStreak,
  getSeasonProgress,
  getViewedMinutes,
  isValidSeenAt,
} from "./progreso";

export interface AchievementDefinition {
  id: string;
  title: string;
  condition: string;
  titleReward?: string;
  target: number;
  getValue: (catalog: CatalogoSerie, progress: ProgressData) => number;
}

export const animeAchievementRegions = [
  "Kanto",
  "Johto",
  "Hoenn",
  "Sinnoh",
  "Teselia",
  "Kalos",
  "Alola",
  "Galar",
  "Paldea",
  "Hisui",
];

function seasonCompleteCount(
  catalog: CatalogoSerie,
  progress: ProgressData,
): number {
  return catalog.temporadas.filter(
    (season) => getSeasonProgress(season, progress) === 100,
  ).length;
}

function marathonEpisodes(
  catalog: CatalogoSerie,
  progress: ProgressData,
): number {
  const counts = new Map<string, number>();
  for (const seenAt of getEpisodeSeenDates(catalog, progress)) {
    const date = new Date(seenAt).toISOString().slice(0, 10);
    counts.set(date, (counts.get(date) ?? 0) + 1);
  }
  return Math.max(0, ...counts.values());
}

export const achievements: AchievementDefinition[] = [
  {
    id: "primer-episodio",
    title: "Primer paso",
    condition: "Ver 1 episodio",
    target: 1,
    getValue: (catalog, progress) => getSeenEpisodeCount(catalog, progress),
  },
  {
    id: "10-episodios",
    title: "Aprendiz Pokémon",
    condition: "Ver 10 episodios",
    titleReward: "Aprendiz",
    target: 10,
    getValue: (catalog, progress) => getSeenEpisodeCount(catalog, progress),
  },
  {
    id: "50-episodios",
    title: "Viajero incansable",
    condition: "Ver 50 episodios",
    target: 50,
    getValue: (catalog, progress) => getSeenEpisodeCount(catalog, progress),
  },
  {
    id: "100-episodios",
    title: "Rumbo a la victoria",
    condition: "Ver 100 episodios",
    titleReward: "Viajero",
    target: 100,
    getValue: (catalog, progress) => getSeenEpisodeCount(catalog, progress),
  },
  {
    id: "500-episodios",
    title: "Entrenador veterano",
    condition: "Ver 500 episodios",
    target: 500,
    getValue: (catalog, progress) => getSeenEpisodeCount(catalog, progress),
  },
  {
    id: "1000-episodios",
    title: "Leyenda del anime",
    condition: "Ver 1.000 episodios",
    titleReward: "Leyenda del anime",
    target: 1000,
    getValue: (catalog, progress) => getSeenEpisodeCount(catalog, progress),
  },
  {
    id: "primera-temporada",
    title: "Temporada completada",
    condition: "Completar una temporada",
    titleReward: "Compañero",
    target: 1,
    getValue: (catalog, progress) => seasonCompleteCount(catalog, progress),
  },
  {
    id: "cinco-temporadas",
    title: "Cronista de las regiones",
    condition: "Completar 5 temporadas",
    target: 5,
    getValue: (catalog, progress) => seasonCompleteCount(catalog, progress),
  },
  {
    id: "diez-temporadas",
    title: "Viajero veterano",
    condition: "Completar 10 temporadas",
    titleReward: "Viajero veterano",
    target: 10,
    getValue: (catalog, progress) => seasonCompleteCount(catalog, progress),
  },
  {
    id: "todas-temporadas",
    title: "Guardián de la cronología",
    condition: "Completar todas las temporadas",
    titleReward: "Guardián de la cronología",
    target: 29,
    getValue: (catalog, progress) => seasonCompleteCount(catalog, progress),
  },
  {
    id: "peliculas",
    title: "Cine Pokémon",
    condition: "Ver todas las películas",
    target: 0,
    getValue: getSeenMovieCount,
  },
  {
    id: "cinco-peliculas",
    title: "Cinco sesiones de cine",
    condition: "Ver 5 películas",
    target: 5,
    getValue: getSeenMovieCount,
  },
  {
    id: "especiales",
    title: "Explorador de especiales",
    condition: "Ver todos los especiales",
    titleReward: "Explorador",
    target: 0,
    getValue: getSeenSpecialCount,
  },
  {
    id: "racha-7",
    title: "Una semana en marcha",
    condition: "Mantener una racha de 7 días",
    titleReward: "Constante",
    target: 7,
    getValue: (catalog, progress) => {
      const dates = getEpisodeSeenDates(catalog, progress);
      return getStreak(dates).best;
    },
  },
  {
    id: "racha-30",
    title: "Habitante del anime",
    condition: "Mantener una racha de 30 días",
    titleReward: "Habitante del anime",
    target: 30,
    getValue: (catalog, progress) => {
      const dates = getEpisodeSeenDates(catalog, progress);
      return getStreak(dates).best;
    },
  },
  {
    id: "24-horas",
    title: "Veinticuatro horas de viaje",
    condition: "Acumular 24 horas vistas",
    target: 1440,
    getValue: getViewedMinutes,
  },
  {
    id: "100-horas",
    title: "100 horas de aventura",
    condition: "Acumular 100 horas vistas",
    titleReward: "Entrenador constante",
    target: 6000,
    getValue: getViewedMinutes,
  },
  {
    id: "maraton-10",
    title: "Maratón perfecto",
    condition: "Ver 10 episodios en un día",
    titleReward: "Maratonista",
    target: 10,
    getValue: (catalog, progress) => marathonEpisodes(catalog, progress),
  },
  {
    id: "serie-completa",
    title: "Maestro Pokémon",
    condition: "Completar todos los episodios",
    titleReward: "Maestro Pokémon",
    target: 0,
    getValue: (catalog, progress) => getSeenEpisodeCount(catalog, progress),
  },
];

export function getAchievementTarget(
  achievement: AchievementDefinition,
  catalog: CatalogoSerie,
): number {
  switch (achievement.id) {
    case "peliculas":
      return catalog.peliculas.length;
    case "especiales":
      return catalog.especiales.length;
    case "todas-temporadas":
      return catalog.temporadas.length;
    case "serie-completa":
      return catalog.temporadas.reduce(
        (total, season) => total + season.episodios.length,
        0,
      );
    default:
      return achievement.target;
  }
}

export function regionAchievementId(region: string): string {
  return `region-${region.toLocaleLowerCase("es")}`;
}

export function getRegionCompletedCount(
  catalog: CatalogoSerie,
  progress: ProgressData,
): number {
  return animeAchievementRegions.filter((region) => {
    const seasons = catalog.temporadas.filter(
      (season) => season.region === region,
    );
    return (
      seasons.length > 0 &&
      seasons.every((season) => getSeasonProgress(season, progress) === 100)
    );
  }).length;
}

export function getRegionProgress(
  catalog: CatalogoSerie,
  progress: ProgressData,
  region: string,
): number {
  const seasons = catalog.temporadas.filter(
    (season) => season.region === region,
  );
  if (seasons.length === 0) return 0;
  const seen = seasons.reduce(
    (total, season) =>
      total +
      season.episodios.filter((episode) =>
        isValidSeenAt(progress.episodes[episode.id]?.seenAt),
      ).length,
    0,
  );
  const total = seasons.reduce(
    (sum, season) => sum + season.episodios.length,
    0,
  );
  return total === 0 ? 0 : Math.round((seen / total) * 100);
}

export function getAchievementStates(
  catalog: CatalogoSerie,
  progress: ProgressData,
  previous: AchievementProgressState,
  now = new Date(),
) {
  const unlockedAt = { ...previous.unlockedAt };
  const newlyUnlocked: AchievementDefinition[] = [];

  for (const achievement of achievements) {
    const target = getAchievementTarget(achievement, catalog);
    if (
      target > 0 &&
      !unlockedAt[achievement.id] &&
      achievement.getValue(catalog, progress) >= target
    ) {
      unlockedAt[achievement.id] = now.toISOString();
      newlyUnlocked.push(achievement);
    }
  }

  for (const region of animeAchievementRegions) {
    const id = regionAchievementId(region);
    if (
      !unlockedAt[id] &&
      getRegionProgress(catalog, progress, region) === 100
    ) {
      unlockedAt[id] = now.toISOString();
      newlyUnlocked.push({
        id,
        title: `Maestro de ${region}`,
        condition: `Completar todas las temporadas asociadas a ${region}`,
        titleReward: `Maestro de ${region}`,
        target: 100,
        getValue: (_catalog, current) =>
          getRegionProgress(_catalog, current, region),
      });
    }
  }

  return { unlockedAt, newlyUnlocked };
}
