export interface UnifiedFavoriteState {
  episodes: Record<string, boolean>;
  movies: Record<string, boolean>;
  specials: Record<string, boolean>;
}

export const emptyUnifiedFavorites = (): UnifiedFavoriteState => ({
  episodes: {},
  movies: {},
  specials: {},
});
