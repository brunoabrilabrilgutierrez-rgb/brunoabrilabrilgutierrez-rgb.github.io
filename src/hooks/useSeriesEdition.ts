import { useEffect, useState } from "react";
import { getLocale } from "../lib/i18n";
import { storage } from "../lib/storage";
import type { SeriesEdition } from "../lib/edition";

export function useSeriesEdition() {
  const [edition, setEdition] = useState<SeriesEdition>(() => {
    const stored = storage.read<SeriesEdition>("chronotrack.series-edition");
    if (stored) return stored;
    return getLocale() === "ja" ? "oriental" : "occidental";
  });

  useEffect(() => {
    storage.write("chronotrack.series-edition", edition);
  }, [edition]);

  return { edition, setEdition };
}
