export interface PokedexProgress {
  seen: Record<number, boolean>;
  favorites: Record<number, boolean>;
}

export const emptyPokedexProgress = (): PokedexProgress => ({
  seen: {},
  favorites: {},
});

function readPokemonFlags(value: unknown): Record<number, boolean> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return {};
  }
  const flags: Record<number, boolean> = {};
  for (const [id, flag] of Object.entries(value)) {
    const pokemonId = Number(id);
    if (
      /^\d+$/.test(id) &&
      Number.isInteger(pokemonId) &&
      pokemonId >= 1 &&
      pokemonId <= 1025 &&
      typeof flag === "boolean"
    ) {
      flags[pokemonId] = flag;
    }
  }
  return flags;
}

export function normalizePokedexProgress(value: unknown): PokedexProgress {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return emptyPokedexProgress();
  }
  const stored = value as Partial<PokedexProgress>;
  return {
    seen: readPokemonFlags(stored.seen),
    favorites: readPokemonFlags(stored.favorites),
  };
}
