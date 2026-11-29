import { useContext } from "react";
import {
  TcgCollectionContext,
  type TcgCollectionValue,
} from "./tcgCollectionContext";

export function useTcgCollection(): TcgCollectionValue {
  const value = useContext(TcgCollectionContext);
  if (!value) {
    throw new Error(
      "useTcgCollection debe usarse dentro de TcgCollectionProvider.",
    );
  }
  return value;
}
