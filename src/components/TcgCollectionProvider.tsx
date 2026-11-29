import { useEffect, useState, type ReactNode } from "react";
import { storage } from "../lib/storage";
import { emptyTcgProgress, type TcgProgress } from "../store/tcg";
import {
  TcgCollectionContext,
  type TcgCollectionValue,
} from "../hooks/tcgCollectionContext";

const STORAGE_KEY = "chronotrack.tcg.progress";

export function TcgCollectionProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<TcgProgress>(() => {
    const stored = storage.read<TcgProgress>(STORAGE_KEY);
    if (
      !stored ||
      typeof stored.inventory !== "object" ||
      stored.inventory === null ||
      Array.isArray(stored.inventory)
    ) {
      return emptyTcgProgress();
    }
    return {
      inventory: stored.inventory,
      wishlist:
        typeof stored.wishlist === "object" &&
        stored.wishlist !== null &&
        !Array.isArray(stored.wishlist)
          ? stored.wishlist
          : {},
    };
  });

  useEffect(() => {
    storage.write(STORAGE_KEY, progress);
  }, [progress]);

  const value: TcgCollectionValue = [progress, setProgress];
  return (
    <TcgCollectionContext.Provider value={value}>
      {children}
    </TcgCollectionContext.Provider>
  );
}
