export interface EpisodioSerie {
  id: string;
  numeroGlobal: number;
  numeroTemporada: number;
  titulo: string;
  tituloEs?: string;
  tituloLatino?: string;
  tituloEn?: string;
  tituloJa?: string;
  duracion: number;
  especial: boolean;
  pendiente: boolean;
}

export interface TemporadaSerie {
  id: string;
  numero: number;
  nombre: string;
  region: string;
  anoInicio: number;
  anoFin: number;
  numeroEpisodios: number;
  duracionMedia: number;
  episodios: EpisodioSerie[];
  pendiente?: boolean;
}

export interface PeliculaSerie {
  id: string;
  titulo: string;
  tituloEs?: string;
  tituloLatino?: string;
  tituloEn?: string;
  ano: number;
  duracion: number;
  duracionPendiente?: boolean;
  duracionNota?: string;
  posicionRecomendada: string;
  temporadaDespues: number | null;
  region: string;
  continuidad: "principal" | "alternativa" | "remake" | "accion-real";
  sinopsis: string;
  posterUrl?: string;
  pendiente: boolean;
}

export function getMovieTitle(movie: PeliculaSerie): string {
  return movie.tituloEs ?? movie.tituloLatino ?? movie.tituloEn ?? movie.titulo;
}

export interface EspecialSerie {
  id: string;
  titulo: string;
  ano: number;
  duracion: number;
  posicionRecomendada: string;
  pendiente: boolean;
}

export interface CatalogoSerie {
  version: 1;
  temporadas: TemporadaSerie[];
  peliculas: PeliculaSerie[];
  especiales: EspecialSerie[];
}
