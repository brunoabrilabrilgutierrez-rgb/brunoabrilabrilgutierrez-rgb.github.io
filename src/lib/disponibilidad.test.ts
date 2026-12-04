import { describe, expect, it } from "vitest";
import {
  banderaPais,
  disponibilidadVacia,
  guardarDisponibilidad,
  leerDisponibilidad,
  validarDisponibilidad,
} from "./disponibilidad";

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
