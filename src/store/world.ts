export interface WorldFavorites {
  regions: Record<string, boolean>;
  characters: Record<string, boolean>;
}

export const emptyWorldFavorites = (): WorldFavorites => ({
  regions: {},
  characters: {},
});
