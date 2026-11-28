import { describe, expect, it } from "vitest";
import type { CatalogoSerie } from "../data/serie";
import { emptyProgress } from "../store/progreso";
import {
  getProgressPercentage,
  getRemainingMinutes,
  getStreak,
  markThroughEpisode,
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
  });

  it("calcula racha actual y mejor", () => {
    const result = getStreak(
      ["2026-11-26T12:00:00Z", "2026-11-27T12:00:00Z", "2026-11-28T12:00:00Z"],
      new Date("2026-11-28T15:00:00Z"),
    );
    expect(result.current).toBe(3);
    expect(result.best).toBe(3);
  });
});
