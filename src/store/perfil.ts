export interface ProfileVisibility {
  hours: boolean;
  episodes: boolean;
  percentage: boolean;
  streak: boolean;
  favoritePokemon: boolean;
  team: boolean;
  favoriteCharacter: boolean;
  favoriteRegion: boolean;
  favoriteSeason: boolean;
  achievements: boolean;
  completedRegions: boolean;
  completedSeasons: boolean;
  biography: boolean;
}

export interface ProfileData {
  name: string;
  avatar: string;
  avatarColor: string;
  themeColor: string;
  banner: "aurora" | "arena" | "pokeball" | "noche";
  biography: string;
  title: string;
  favoritePokemonId: number | null;
  team: number[];
  favoriteCharacterId: string;
  favoriteRegionId: string;
  favoriteSeasonId: string;
  highlightedAchievements: string[];
  visibility: ProfileVisibility;
}

export const defaultProfile = (): ProfileData => ({
  name: "Entrenador",
  avatar: "E",
  avatarColor: "#e11d48",
  themeColor: "#e11d48",
  banner: "aurora",
  biography: "",
  title: "",
  favoritePokemonId: null,
  team: [],
  favoriteCharacterId: "",
  favoriteRegionId: "",
  favoriteSeasonId: "",
  highlightedAchievements: [],
  visibility: {
    hours: false,
    episodes: false,
    percentage: false,
    streak: false,
    favoritePokemon: false,
    team: false,
    favoriteCharacter: false,
    favoriteRegion: false,
    favoriteSeason: false,
    achievements: false,
    completedRegions: false,
    completedSeasons: false,
    biography: false,
  },
});
