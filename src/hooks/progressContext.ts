import { createContext, type Dispatch, type SetStateAction } from "react";
import type { ProgressData } from "../store/progreso";

export const ProgressContext = createContext<
  [ProgressData, Dispatch<SetStateAction<ProgressData>>] | null
>(null);
