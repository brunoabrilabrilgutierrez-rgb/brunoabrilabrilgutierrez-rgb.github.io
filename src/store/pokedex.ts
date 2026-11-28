export interface PokedexProgress {
  seen: Record<number, boolean>;
  favorites: Record<number, boolean>;
}

export const emptyPokedexProgress = (): PokedexProgress => ({
  seen: {},
  favorites: {},
});
