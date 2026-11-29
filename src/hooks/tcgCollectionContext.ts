import { createContext, type Dispatch, type SetStateAction } from "react";
import type { TcgProgress } from "../store/tcg";

export type TcgCollectionValue = [
  TcgProgress,
  Dispatch<SetStateAction<TcgProgress>>,
];

export const TcgCollectionContext = createContext<TcgCollectionValue | null>(
  null,
);
