import { useEffect, useState } from "react";
import { storage } from "../lib/storage";
import {
  normalizePokedexProgress,
  type PokedexProgress,
} from "../store/pokedex";

export function usePokedexProgress() {
  const [progress, setProgress] = useState<PokedexProgress>(() => {
    return normalizePokedexProgress(
      storage.read<unknown>("chronotrack.pokedex"),
    );
  });

  useEffect(() => {
    storage.write("chronotrack.pokedex", progress);
  }, [progress]);

  return [progress, setProgress] as const;
}
