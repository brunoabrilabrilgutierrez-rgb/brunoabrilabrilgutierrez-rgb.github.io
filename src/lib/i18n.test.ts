import { describe, expect, it, vi } from "vitest";

vi.mock("./storage", () => ({
  storage: {
    read: vi.fn(),
    write: vi.fn(),
  },
}));

import { getEpisodeTitle } from "./i18n";

describe("getEpisodeTitle", () => {
  it("uses the requested localized title when it exists", () => {
    expect(
      getEpisodeTitle(
        {
          titulo: "Título en español",
          tituloEs: "Título de España",
          tituloEn: "English title",
          pendiente: true,
        },
        "es-ES",
      ),
    ).toEqual({ title: "Título de España", pending: false });
  });

  it("marks the available fallback when a localized title is missing", () => {
    expect(
      getEpisodeTitle(
        {
          titulo: "English title",
          tituloEn: "English title",
          pendiente: true,
        },
        "es-ES",
      ),
    ).toEqual({ title: "English title", pending: true });
  });

  it("uses the Japanese title when the app is set to Japanese", () => {
    expect(
      getEpisodeTitle(
        {
          titulo: "English title",
          tituloEn: "English title",
          tituloJa: "ポケモン！",
          pendiente: true,
        },
        "ja",
      ),
    ).toEqual({ title: "ポケモン！", pending: false });
  });
});
