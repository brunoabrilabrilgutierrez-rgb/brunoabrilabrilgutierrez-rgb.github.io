import { describe, expect, it } from "vitest";
import type { CatalogoSerie } from "../data/serie";
import { emptyProgress } from "../store/progreso";
import {
  getCompletedSeasonCount,
  getProgressPercentage,
  getRecentEpisodes,
  getRemainingMinutes,
  getSeenEpisodeCount,
  getSeenMovieCount,
  getStreak,
  markThroughEpisode,
  getViewedMinutes,
} from "./progreso";

const catalog: CatalogoSerie = {
  version: 1,
  peliculas: [],
  especiales: [],
  temporadas: [
    {
      id: "temporada-1",
      numero: 1,
      nombre: "Prueba",
      region: "Kanto",
      anoInicio: 1997,
      anoFin: 1998,
      numeroEpisodios: 3,
      duracionMedia: 20,
      episodios: [
        {
          id: "e1",
          numeroGlobal: 1,
          numeroTemporada: 1,
          titulo: "Uno",
          duracion: 20,
          especial: false,
          pendiente: false,
        },
        {
          id: "e2",
          numeroGlobal: 2,
          numeroTemporada: 2,
          titulo: "Dos",
          duracion: 20,
          especial: false,
          pendiente: false,
        },
        {
          id: "e3",
          numeroGlobal: 3,
          numeroTemporada: 3,
          titulo: "Tres",
          duracion: 20,
          especial: false,
          pendiente: false,
        },
      ],
    },
  ],
};

describe("lógica de progreso", () => {
  it("marca todos los episodios hasta el seleccionado", () => {
    const result = markThroughEpisode(
      catalog,
      emptyProgress(),
      "e2",
      "2026-11-28T10:00:00Z",
    );
    expect(Object.keys(result.episodes)).toHaveLength(2);
    expect(result.episodes.e2.seenAt).toBe("2026-11-28T10:00:00Z");
  });

  it("calcula porcentaje y tiempo restante", () => {
    let progress = emptyProgress();
    progress = markThroughEpisode(catalog, progress, "e2");
    expect(getProgressPercentage(catalog, progress)).toBe(67);
    expect(getRemainingMinutes(catalog, progress)).toBe(20);
    expect(getViewedMinutes(catalog, progress)).toBe(40);
    expect(getCompletedSeasonCount(catalog, progress)).toBe(0);
  });

  it("ignora claves antiguas que no existen en el catálogo", () => {
    const progress = {
      ...emptyProgress(),
      episodes: { e1: { seenAt: "fecha-inválida" } },
      movies: { "removed-movie": { seenAt: "2026-11-28T10:00:00Z" } },
      includeMovies: true,
    };
    expect(getSeenEpisodeCount(catalog, progress)).toBe(0);
    expect(getSeenMovieCount(catalog, progress)).toBe(0);
    expect(getProgressPercentage(catalog, progress)).toBe(0);
  });

  it("ordena actividad reciente por fecha y limita resultados", () => {
    const progress = {
      ...emptyProgress(),
      episodes: {
        e1: { seenAt: "2026-11-26T10:00:00Z" },
        e2: { seenAt: "2026-11-28T10:00:00Z" },
        e3: { seenAt: "2026-11-27T10:00:00Z" },
      },
    };
    expect(
      getRecentEpisodes(catalog, progress, 2).map(({ episode }) => episode.id),
    ).toEqual(["e2", "e3"]);
  });

  it("calcula racha actual y mejor", () => {
    const result = getStreak(
      ["2026-11-26T12:00:00Z", "2026-11-27T12:00:00Z", "2026-11-28T12:00:00Z"],
      new Date("2026-11-28T15:00:00Z"),
    );
    expect(result.current).toBe(3);
    expect(result.best).toBe(3);
  });

  it("ignora fechas dañadas en el historial", () => {
    expect(getStreak(["no-es-una-fecha"])).toEqual({ current: 0, best: 0 });
  });
});
