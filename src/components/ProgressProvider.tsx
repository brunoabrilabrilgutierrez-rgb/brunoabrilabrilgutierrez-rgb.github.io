import { useEffect, useState, type ReactNode } from "react";
import { storage } from "../lib/storage";
import { emptyProgress, type ProgressData } from "../store/progreso";
import { ProgressContext } from "../hooks/progressContext";

const STORAGE_KEY = "chronotrack.progress";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readProgress(): ProgressData {
  const stored = storage.read<Partial<ProgressData>>(STORAGE_KEY);
  if (!stored || !isRecord(stored) || stored.schemaVersion !== 1) {
    return emptyProgress();
  }

  const defaults = emptyProgress();
  return {
    ...defaults,
    ...stored,
    episodes: isRecord(stored.episodes) ? stored.episodes : {},
    movies: isRecord(stored.movies) ? stored.movies : {},
    specials: isRecord(stored.specials) ? stored.specials : {},
    includeMovies:
      typeof stored.includeMovies === "boolean"
        ? stored.includeMovies
        : defaults.includeMovies,
    includeSpecials:
      typeof stored.includeSpecials === "boolean"
        ? stored.includeSpecials
        : defaults.includeSpecials,
    viewingOrder:
      stored.viewingOrder === "emision" ||
      stored.viewingOrder === "region" ||
      stored.viewingOrder === "peliculas"
        ? stored.viewingOrder
        : defaults.viewingOrder,
    dailyEpisodes:
      Number.isInteger(stored.dailyEpisodes) && stored.dailyEpisodes > 0
        ? stored.dailyEpisodes
        : defaults.dailyEpisodes,
    dailyMinutes:
      Number.isInteger(stored.dailyMinutes) && stored.dailyMinutes > 0
        ? stored.dailyMinutes
        : defaults.dailyMinutes,
  };
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(readProgress);

  useEffect(() => {
    storage.write(STORAGE_KEY, progress);
  }, [progress]);

  useEffect(() => {
    const syncFromOtherTab = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setProgress(readProgress());
    };
    window.addEventListener("storage", syncFromOtherTab);
    return () => window.removeEventListener("storage", syncFromOtherTab);
  }, []);

  return (
    <ProgressContext.Provider value={[progress, setProgress]}>
      {children}
    </ProgressContext.Provider>
  );
}
