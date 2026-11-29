import { useEffect, useState } from "react";
import { storage } from "../lib/storage";
import { normalizeWorldFavorites, type WorldFavorites } from "../store/world";

export function useWorldFavorites() {
  const [favorites, setFavorites] = useState<WorldFavorites>(() =>
    normalizeWorldFavorites(
      storage.read<unknown>("chronotrack.world-favorites"),
    ),
  );

  useEffect(() => {
    storage.write("chronotrack.world-favorites", favorites);
  }, [favorites]);

  return [favorites, setFavorites] as const;
}
