import { describe, expect, it } from "vitest";
import { normalizeWorldFavorites } from "./world";

describe("normalización de favoritos de regiones y personajes", () => {
  it("mantiene solo favoritos booleanos con identificadores", () => {
    expect(
      normalizeWorldFavorites({
        regions: { kanto: true, invalid: "yes" },
        characters: { ash: false, "": true },
      }),
    ).toEqual({
      regions: { kanto: true },
      characters: { ash: false },
    });
  });
});
