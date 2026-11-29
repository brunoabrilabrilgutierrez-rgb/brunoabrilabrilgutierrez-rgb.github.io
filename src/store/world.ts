export interface WorldFavorites {
  regions: Record<string, boolean>;
  characters: Record<string, boolean>;
}

export const emptyWorldFavorites = (): WorldFavorites => ({
  regions: {},
  characters: {},
});

function readFavorites(value: unknown): Record<string, boolean> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(value).filter(
      ([key, favorite]) => key.length > 0 && typeof favorite === "boolean",
    ),
  );
}

export function normalizeWorldFavorites(value: unknown): WorldFavorites {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return emptyWorldFavorites();
  }
  const stored = value as Partial<WorldFavorites>;
  return {
    regions: readFavorites(stored.regions),
    characters: readFavorites(stored.characters),
  };
}
