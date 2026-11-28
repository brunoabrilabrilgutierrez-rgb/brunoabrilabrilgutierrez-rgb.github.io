export interface EpisodeProgress {
  seenAt?: string;
  favorite?: boolean;
  note?: string;
  rating?: number;
}

export interface ProgressData {
  schemaVersion: 1;
  episodes: Record<string, EpisodeProgress>;
  movies: Record<string, { seenAt: string }>;
  specials: Record<string, { seenAt: string }>;
  includeMovies: boolean;
  includeSpecials: boolean;
  viewingOrder: "emision" | "region" | "peliculas";
  dailyEpisodes: number;
  dailyMinutes: number;
}

export const emptyProgress = (): ProgressData => ({
  schemaVersion: 1,
  episodes: {},
  movies: {},
  specials: {},
  includeMovies: false,
  includeSpecials: false,
  viewingOrder: "emision",
  dailyEpisodes: 2,
  dailyMinutes: 44,
});
