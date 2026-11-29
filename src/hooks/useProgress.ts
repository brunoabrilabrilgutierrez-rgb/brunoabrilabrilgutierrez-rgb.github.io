import { useContext } from "react";
import { ProgressContext } from "./progressContext";

export function useProgress() {
  const progress = useContext(ProgressContext);
  if (!progress) {
    throw new Error("useProgress debe usarse dentro de ProgressProvider.");
  }
  return progress;
}
