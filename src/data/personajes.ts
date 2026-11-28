export interface CharacterData {
  id: string;
  name: string;
  role:
    | "protagonista"
    | "compañero"
    | "rival"
    | "villano"
    | "líder"
    | "campeón"
    | "profesor";
  region: string;
  pokemon: string[];
  seasons: number[];
  description: string;
  pending?: boolean;
}
