import { describe, expect, it } from "vitest";
import type { CatalogoSerie } from "../data/serie";
import { emptyAchievements } from "../store/logros";
import { emptyProgress } from "../store/progreso";
import {
  getAchievementStates,
  getAchievementTarget,
  achievements,
} from "./logros";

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
      numeroEpisodios: 1,
      duracionMedia: 22,
      episodios: [
        {
          id: "e1",
          numeroGlobal: 1,
          numeroTemporada: 1,
          titulo: "Uno",
          duracion: 22,
          especial: false,
          pendiente: false,
        },
      ],
    },
  ],
};

describe("desbloqueo de logros", () => {
  it("desbloquea el primer episodio", () => {
    const progress = {
      ...emptyProgress(),
      episodes: {
        e1: { seenAt: "2026-11-28T12:00:00Z" },
      },
    };
    const result = getAchievementStates(
      catalog,
      progress,
      emptyAchievements(),
      new Date("2026-11-28T12:00:00Z"),
    );
    expect(
      result.newlyUnlocked.some((item) => item.id === "primer-episodio"),
    ).toBe(true);
  });

  it("no duplica logros ya desbloqueados", () => {
    const progress = {
      ...emptyProgress(),
      episodes: {
        e1: { seenAt: "2026-11-28T12:00:00Z" },
      },
    };
    const first = getAchievementStates(catalog, progress, emptyAchievements());
    const second = getAchievementStates(catalog, progress, {
      ...emptyAchievements(),
      unlockedAt: first.unlockedAt,
    });
    expect(second.newlyUnlocked).toHaveLength(0);
  });

  it("desbloquea Kanto al completar una temporada de Kanto", () => {
    const progress = {
      ...emptyProgress(),
      episodes: {
        e1: { seenAt: "2026-11-28T12:00:00Z" },
      },
    };
    const result = getAchievementStates(catalog, progress, emptyAchievements());
    expect(
      result.newlyUnlocked.some((item) => item.id === "region-kanto"),
    ).toBe(true);
  });

  it("usa las cantidades reales del catálogo en los hitos de finalización", () => {
    expect(
      getAchievementTarget(
        achievements.find((item) => item.id === "serie-completa")!,
        catalog,
      ),
    ).toBe(1);
    expect(
      getAchievementTarget(
        achievements.find((item) => item.id === "peliculas")!,
        catalog,
      ),
    ).toBe(0);
    expect(
      getAchievementStates(catalog, emptyProgress(), emptyAchievements())
        .unlockedAt.peliculas,
    ).toBeUndefined();
  });
});
