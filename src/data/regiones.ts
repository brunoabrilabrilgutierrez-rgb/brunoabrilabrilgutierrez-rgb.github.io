export interface RegionCharacterRef {
  id: string;
  name: string;
  role: string;
  pending: boolean;
}

export interface RegionData {
  id: string;
  name: string;
  games: string[];
  gyms: string[];
  eliteFour: string[];
  champion: string;
  characters: RegionCharacterRef[];
  seasonIds: number[];
  color: string;
  pending: boolean;
}
