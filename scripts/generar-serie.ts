import fs from "node:fs";

interface EpisodeTitleMetadata {
  id: string;
  titulo: string;
  tituloEs?: string;
  tituloLatino?: string;
  tituloEn?: string;
  tituloJa?: string;
  pendiente: boolean;
}

interface ExistingCatalog {
  temporadas: { episodios: EpisodeTitleMetadata[] }[];
}

interface SeasonDefinition {
  numero: number;
  nombre: string;
  region: string;
  anoInicio: number;
  anoFin: number;
  numeroEpisodios: number;
  pendiente?: boolean;
}

const existingCatalogPath = "src/data/serie.json";
const existingTitles = new Map<string, EpisodeTitleMetadata>();
if (fs.existsSync(existingCatalogPath)) {
  const existingCatalog = JSON.parse(
    fs.readFileSync(existingCatalogPath, "utf8"),
  ) as ExistingCatalog;
  for (const season of existingCatalog.temporadas) {
    for (const episode of season.episodios) {
      existingTitles.set(episode.id, episode);
    }
  }
}

const seasons: SeasonDefinition[] = [
  {
    numero: 1,
    nombre: "Liga Índigo",
    region: "Kanto",
    anoInicio: 1997,
    anoFin: 1999,
    numeroEpisodios: 82,
    pendiente: true,
  },
  {
    numero: 2,
    nombre: "Las Islas Naranja",
    region: "Islas Naranja",
    anoInicio: 1999,
    anoFin: 1999,
    numeroEpisodios: 36,
  },
  {
    numero: 3,
    nombre: "Los viajes Johto",
    region: "Johto",
    anoInicio: 1999,
    anoFin: 2000,
    numeroEpisodios: 41,
  },
  {
    numero: 4,
    nombre: "Liga Johto",
    region: "Johto",
    anoInicio: 2000,
    anoFin: 2001,
    numeroEpisodios: 52,
  },
  {
    numero: 5,
    nombre: "Master Quest",
    region: "Johto",
    anoInicio: 2001,
    anoFin: 2002,
    numeroEpisodios: 64,
  },
  {
    numero: 6,
    nombre: "Avanzada",
    region: "Hoenn",
    anoInicio: 2002,
    anoFin: 2003,
    numeroEpisodios: 40,
  },
  {
    numero: 7,
    nombre: "Reto avanzado",
    region: "Hoenn",
    anoInicio: 2003,
    anoFin: 2004,
    numeroEpisodios: 52,
  },
  {
    numero: 8,
    nombre: "Batalla avanzada",
    region: "Hoenn",
    anoInicio: 2004,
    anoFin: 2005,
    numeroEpisodios: 52,
  },
  {
    numero: 9,
    nombre: "Frente Batalla",
    region: "Hoenn",
    anoInicio: 2005,
    anoFin: 2006,
    numeroEpisodios: 47,
  },
  {
    numero: 10,
    nombre: "Diamante y Perla",
    region: "Sinnoh",
    anoInicio: 2006,
    anoFin: 2007,
    numeroEpisodios: 51,
  },
  {
    numero: 11,
    nombre: "Diamante y Perla: Dimensión de batalla",
    region: "Sinnoh",
    anoInicio: 2007,
    anoFin: 2008,
    numeroEpisodios: 52,
  },
  {
    numero: 12,
    nombre: "Diamante y Perla: Batallas galácticas",
    region: "Sinnoh",
    anoInicio: 2008,
    anoFin: 2009,
    numeroEpisodios: 52,
  },
  {
    numero: 13,
    nombre: "Diamante y Perla: Los vencedores de la Liga Sinnoh",
    region: "Sinnoh",
    anoInicio: 2010,
    anoFin: 2010,
    numeroEpisodios: 34,
  },
  {
    numero: 14,
    nombre: "Negro y Blanco",
    region: "Teselia",
    anoInicio: 2010,
    anoFin: 2011,
    numeroEpisodios: 48,
  },
  {
    numero: 15,
    nombre: "Negro y Blanco: Destinos Rivales",
    region: "Teselia",
    anoInicio: 2011,
    anoFin: 2012,
    numeroEpisodios: 49,
  },
  {
    numero: 16,
    nombre: "Negro y Blanco: Aventuras en Teselia",
    region: "Teselia",
    anoInicio: 2012,
    anoFin: 2013,
    numeroEpisodios: 45,
  },
  {
    numero: 17,
    nombre: "XY",
    region: "Kalos",
    anoInicio: 2013,
    anoFin: 2014,
    numeroEpisodios: 48,
  },
  {
    numero: 18,
    nombre: "XY: Rumbo a Kalos",
    region: "Kalos",
    anoInicio: 2014,
    anoFin: 2015,
    numeroEpisodios: 45,
  },
  {
    numero: 19,
    nombre: "XYZ",
    region: "Kalos",
    anoInicio: 2015,
    anoFin: 2016,
    numeroEpisodios: 48,
  },
  {
    numero: 20,
    nombre: "Sol y Luna",
    region: "Alola",
    anoInicio: 2016,
    anoFin: 2017,
    numeroEpisodios: 43,
  },
  {
    numero: 21,
    nombre: "Sol y Luna: Aventuras ultradimensionales",
    region: "Alola",
    anoInicio: 2017,
    anoFin: 2018,
    numeroEpisodios: 48,
  },
  {
    numero: 22,
    nombre: "Sol y Luna: Ultra Leyendas",
    region: "Alola",
    anoInicio: 2018,
    anoFin: 2019,
    numeroEpisodios: 54,
  },
  {
    numero: 23,
    nombre: "Viajes Pokémon",
    region: "Varias",
    anoInicio: 2019,
    anoFin: 2020,
    numeroEpisodios: 48,
  },
  {
    numero: 24,
    nombre: "Viajes maestros Pokémon",
    region: "Varias",
    anoInicio: 2020,
    anoFin: 2021,
    numeroEpisodios: 42,
  },
  {
    numero: 25,
    nombre: "Viajes definitivos Pokémon",
    region: "Varias",
    anoInicio: 2021,
    anoFin: 2023,
    numeroEpisodios: 54,
  },
  {
    numero: 26,
    nombre: "Horizontes Pokémon",
    region: "Paldea",
    anoInicio: 2023,
    anoFin: 2024,
    numeroEpisodios: 45,
  },
  {
    numero: 27,
    nombre: "Horizontes Pokémon: En busca de Laqua",
    region: "Varias",
    anoInicio: 2024,
    anoFin: 2025,
    numeroEpisodios: 44,
  },
  {
    numero: 28,
    nombre: "Horizontes Pokémon: La esperanza se alza",
    region: "Varias",
    anoInicio: 2025,
    anoFin: 2026,
    numeroEpisodios: 47,
  },
  {
    numero: 29,
    nombre: "Horizontes Pokémon: Maravillas por venir",
    region: "Varias",
    anoInicio: 2026,
    anoFin: 2026,
    numeroEpisodios: 23,
    pendiente: true,
  },
];

let globalEpisode = 1;
const temporadas = seasons.map((season) => {
  const episodios = Array.from(
    { length: season.numeroEpisodios },
    (_, index) => {
      const numeroTemporada = index + 1;
      const id = `s${season.numero}-e${numeroTemporada}`;
      const existing = existingTitles.get(id);
      const episodio = {
        id,
        numeroGlobal: globalEpisode,
        numeroTemporada,
        titulo: existing?.titulo ?? `Episodio ${numeroTemporada}`,
        ...(existing?.tituloEs ? { tituloEs: existing.tituloEs } : {}),
        ...(existing?.tituloLatino
          ? { tituloLatino: existing.tituloLatino }
          : {}),
        ...(existing?.tituloEn ? { tituloEn: existing.tituloEn } : {}),
        ...(existing?.tituloJa ? { tituloJa: existing.tituloJa } : {}),
        duracion: 22,
        especial: false,
        pendiente: existing?.pendiente ?? true,
      };
      globalEpisode += 1;
      return episodio;
    },
  );

  return {
    id: `temporada-${season.numero}`,
    numero: season.numero,
    nombre: season.nombre,
    region: season.region,
    anoInicio: season.anoInicio,
    anoFin: season.anoFin,
    numeroEpisodios: season.numeroEpisodios,
    duracionMedia: 22,
    episodios,
    ...(season.pendiente ? { pendiente: true } : {}),
  };
});

const peliculas = Array.from({ length: 23 }, (_, index) => ({
  id: `pelicula-${index + 1}`,
  titulo: `Película ${index + 1}`,
  ano: 0,
  duracion: 0,
  posicionRecomendada: "pendiente",
  pendiente: true,
}));

const especiales = [
  {
    id: "especial-origen",
    titulo: "Origen Pokémon",
    ano: 2013,
    duracion: 90,
    posicionRecomendada: "Entre las temporadas 16 y 17",
    pendiente: false,
  },
  {
    id: "especial-generaciones",
    titulo: "Pokémon Generaciones",
    ano: 2016,
    duracion: 0,
    posicionRecomendada: "A lo largo de las temporadas 1 a 19",
    pendiente: true,
  },
  {
    id: "especial-crepusculo-alas",
    titulo: "Pokémon: Crepúsculo Alado",
    ano: 2020,
    duracion: 0,
    posicionRecomendada: "Durante Viajes Pokémon",
    pendiente: true,
  },
];

const catalogo = { version: 1, temporadas, peliculas, especiales };
fs.mkdirSync("src/data", { recursive: true });
fs.writeFileSync(
  "src/data/serie.json",
  `${JSON.stringify(catalogo, null, 2)}\n`,
  "utf8",
);
console.log(
  `Generadas ${temporadas.length} temporadas y ${globalEpisode - 1} episodios`,
);
