import { describe, expect, it } from "vitest";
import { calculateTypeRelations } from "./pokeapi";

describe("relaciones de tipos", () => {
  it("calcula debilidad del tipo fuego", () => {
    const result = calculateTypeRelations(["fire"]);
    expect(result.weaknesses).toContain("water");
    expect(result.resistances).toContain("fire");
  });

  it("combina tipos dobles", () => {
    const result = calculateTypeRelations(["grass", "poison"]);
    expect(result.weaknesses.length).toBeGreaterThan(0);
  });
});
