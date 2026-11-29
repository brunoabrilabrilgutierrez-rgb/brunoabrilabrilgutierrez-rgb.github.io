import { describe, expect, it } from "vitest";
import { normalizePokedexProgress } from "./pokedex";

describe("normalización del progreso de la Pokédex", () => {
  it("recupera mapas válidos sin conservar identificadores o valores inválidos", () => {
    expect(
      normalizePokedexProgress({
        seen: { "25": true, "1026": true, invalid: true, "6": "yes" },
        favorites: { "6": true },
      }),
    ).toEqual({
      seen: { 25: true },
      favorites: { 6: true },
    });
  });

  it("usa valores vacíos para datos guardados con una forma inválida", () => {
    expect(normalizePokedexProgress(null)).toEqual({ seen: {}, favorites: {} });
  });
});
