import { useEffect, useState } from "react";
import { storage } from "../lib/storage";
import { emptyProgress, type ProgressData } from "../store/progreso";

export function useProgress() {
  const [progress, setProgress] = useState<ProgressData>(() => {
    const stored = storage.read<ProgressData>("chronotrack.progress");
    if (!stored || stored.schemaVersion !== 1) return emptyProgress();
    return {
      ...emptyProgress(),
      ...stored,
      episodes: stored.episodes ?? {},
      movies: stored.movies ?? {},
      specials: stored.specials ?? {},
    };
  });

  useEffect(() => {
    storage.write("chronotrack.progress", progress);
  }, [progress]);

  return [progress, setProgress] as const;
}
