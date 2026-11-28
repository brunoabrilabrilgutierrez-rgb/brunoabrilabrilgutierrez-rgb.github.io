import { describe, expect, it } from "vitest";
import type { EpisodioSerie } from "../data/serie";
import { getEditionEpisodes, getVisibleEpisodeCount } from "./episodeEdition";

const episodes = Array.from({ length: 82 }, (_, index): EpisodioSerie => ({
  id: `e${index + 1}`,
  numeroGlobal: index + 1,
  numeroTemporada: index + 1,
  titulo: `Episodio ${index + 1}`,
  duracion: 22,
  especial: false,
  pendiente: true,
}));

describe("edición regional de episodios", () => {
  it("muestra 52 episodios en la primera temporada occidental", () => {
    expect(getVisibleEpisodeCount(1, 82, "occidental")).toBe(52);
    expect(getEditionEpisodes(1, episodes, "occidental")).toHaveLength(52);
  });

  it("muestra 82 episodios en la primera temporada oriental", () => {
    expect(getVisibleEpisodeCount(1, 82, "oriental")).toBe(82);
    expect(getEditionEpisodes(1, episodes, "oriental")).toHaveLength(82);
  });
});
