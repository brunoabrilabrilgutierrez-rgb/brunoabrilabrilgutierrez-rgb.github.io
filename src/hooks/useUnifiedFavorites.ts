import { useEffect, useState } from "react";
import { storage } from "../lib/storage";
import {
  emptyUnifiedFavorites,
  type UnifiedFavoriteState,
} from "../store/favoritos";

export function useUnifiedFavorites() {
  const [favorites, setFavorites] = useState<UnifiedFavoriteState>(
    () =>
      storage.read<UnifiedFavoriteState>("chronotrack.unified-favorites") ??
      emptyUnifiedFavorites(),
  );

  useEffect(() => {
    storage.write("chronotrack.unified-favorites", favorites);
  }, [favorites]);

  return [favorites, setFavorites] as const;
}
