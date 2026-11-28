import { useEffect, useState } from "react";
import { storage } from "../lib/storage";
import { emptyPokedexProgress, type PokedexProgress } from "../store/pokedex";

export function usePokedexProgress() {
  const [progress, setProgress] = useState<PokedexProgress>(() => {
    const stored = storage.read<PokedexProgress>("chronotrack.pokedex");
    return stored ?? emptyPokedexProgress();
  });

  useEffect(() => {
    storage.write("chronotrack.pokedex", progress);
  }, [progress]);

  return [progress, setProgress] as const;
}
