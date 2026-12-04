import { describe, expect, it } from "vitest";
import {
  banderaPais,
  disponibilidadVacia,
  guardarDisponibilidad,
  leerDisponibilidad,
  validarDisponibilidad,
} from "./disponibilidad";
import { disponibilidadInicialPorTemporada } from "../data/disponibilidad";

describe("disponibilidad de temporadas", () => {
  it("starts without unverified availability claims", () => {
    const data = disponibilidadVacia();

    expect(data.estadoEmision).toBe("Sin información confirmada");
    expect(data.plataformas).toEqual([]);
  });

  it("saves per-season data without replacing other stored records", () => {
    const original = JSON.stringify({ "temporada-2": { preserved: true } });
    const updated = guardarDisponibilidad(
      original,
      "temporada-1",
      disponibilidadVacia(),
    );

    expect(leerDisponibilidad(updated, "temporada-1")).toEqual(
      disponibilidadVacia(),
    );
    expect(JSON.parse(updated)["temporada-2"]).toEqual({ preserved: true });
  });

  it("uses verified initial data when no browser override exists", () => {
    const season = disponibilidadInicialPorTemporada["temporada-24"];
    const loaded = leerDisponibilidad(null, "temporada-24", season);

    expect(loaded.paisEstreno).toBe("Japón");
    expect(loaded.periodoArcoOriginal).toBe("2019–2023");
    expect(loaded.plataformas[0]).toMatchObject({
      nombre: "Atresplayer",
      codigoPais: "ES",
      estado: "Disponible",
    });
    expect(loaded.plataformas[0].detalle).toContain("42 de 42 episodios");
  });

  it("provides sourced original-arc context for every catalog season", () => {
    expect(Object.keys(disponibilidadInicialPorTemporada)).toHaveLength(29);
    for (const data of Object.values(disponibilidadInicialPorTemporada)) {
      expect(data.paisEstreno).toBe("Japón");
      expect(data.fuenteOficial).toMatch(/^https:\/\//);
      expect(data.notaEmisionOriginal).toBeTruthy();
    }
  });

  it("requires official HTTPS sources before confirming statuses", () => {
    const data = disponibilidadVacia();
    data.plataformas = [
      {
        id: "streaming-1",
        nombre: "Servicio",
        logoUrl: "",
        pais: "España",
        codigoPais: "ES",
        idiomas: "Español",
        enlaceOficial: "",
        estado: "Disponible",
      },
    ];

    expect(validarDisponibilidad(data)).toContain("enlace oficial HTTPS");
    data.plataformas[0].enlaceOficial = "https://example.com";
    expect(validarDisponibilidad(data)).toBeNull();
  });

  it("creates flags only from valid two-letter country codes", () => {
    expect(banderaPais("JP")).toBe("🇯🇵");
    expect(banderaPais("")).toBe("🏳️");
  });
});
