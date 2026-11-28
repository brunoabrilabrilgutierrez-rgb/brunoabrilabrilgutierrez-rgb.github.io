import { useEffect, useMemo, useState } from "react";
import serie from "../data/serie.json";
import type { CatalogoSerie } from "../data/serie";
import { getAchievementStates } from "../lib/logros";
import { storage } from "../lib/storage";
import {
  emptyAchievements,
  type AchievementProgressState,
} from "../store/logros";
import { useProgress } from "./useProgress";

export function useAchievements() {
  const catalog = serie as CatalogoSerie;
  const [progress] = useProgress();
  const [state, setState] = useState<AchievementProgressState>(() => {
    const stored = storage.read<AchievementProgressState>(
      "chronotrack.achievements",
    );
    if (!stored || typeof stored.unlockedAt !== "object") {
      return emptyAchievements();
    }
    return {
      ...emptyAchievements(),
      ...stored,
      unlockedAt: stored.unlockedAt ?? {},
    };
  });
  const [newlyUnlocked, setNewlyUnlocked] = useState<string[]>([]);

  const result = useMemo(
    () => getAchievementStates(catalog, progress, state),
    [catalog, progress, state],
  );

  useEffect(() => {
    if (result.newlyUnlocked.length === 0) return;
    const next = { ...state, unlockedAt: result.unlockedAt };
    storage.write("chronotrack.achievements", next);
    queueMicrotask(() => {
      setState(next);
      setNewlyUnlocked(
        result.newlyUnlocked.map((achievement) => achievement.title),
      );
    });
  }, [result, state]);

  return {
    state,
    newlyUnlocked,
    clearNewlyUnlocked: () => setNewlyUnlocked([]),
    setEquippedTitle: (title: string | null) => {
      const next = { ...state, equippedTitleId: title };
      setState(next);
      storage.write("chronotrack.achievements", next);
    },
  };
}
