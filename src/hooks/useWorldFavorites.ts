import { useEffect, useState } from "react";
import { storage } from "../lib/storage";
import { emptyWorldFavorites, type WorldFavorites } from "../store/world";

export function useWorldFavorites() {
  const [favorites, setFavorites] = useState<WorldFavorites>(
    () =>
      storage.read<WorldFavorites>("chronotrack.world-favorites") ??
      emptyWorldFavorites(),
  );

  useEffect(() => {
    storage.write("chronotrack.world-favorites", favorites);
  }, [favorites]);

  return [favorites, setFavorites] as const;
}
