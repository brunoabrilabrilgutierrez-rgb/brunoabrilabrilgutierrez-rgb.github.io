import type { DisponibilidadTemporada } from "../lib/disponibilidad";

const archivoPokémon = "https://www.pokemon.co.jp/tv_movie/anime/";
const tvTokyoHorizons = "https://www.tv-tokyo.co.jp/anime/pocketmonster2023/";
const atresLogo =
  "https://images.justwatch.com/icon_wide/338298977/s160/atres.jpeg";
const fechaVerificacion = "2026-12-04";

const arcosOriginales = [
  {
    desde: 1,
    hasta: 1,
    nombre: "Pocket Monsters",
    periodo: "1997–1999",
    fuente: `${archivoPokémon}pokemon.html`,
  },
  {
    desde: 2,
    hasta: 2,
    nombre: "Pocket Monsters: Orange Islands",
    periodo: "1999",
    fuente: `${archivoPokémon}orange.html`,
  },
  {
    desde: 3,
    hasta: 5,
    nombre: "Pocket Monsters: Gold & Silver",
    periodo: "1999–2002",
    fuente: `${archivoPokémon}gs.html`,
  },
  {
    desde: 6,
    hasta: 9,
    nombre: "Pocket Monsters: Advanced Generation",
    periodo: "2002–2006",
    fuente: `${archivoPokémon}advance.html`,
  },
  {
    desde: 10,
    hasta: 13,
    nombre: "Pocket Monsters: Diamond & Pearl",
    periodo: "2006–2010",
    fuente: `${archivoPokémon}dp.html`,
  },
  {
    desde: 14,
    hasta: 16,
    nombre: "Pocket Monsters: Best Wishes",
    periodo: "2010–2013",
    fuente: `${archivoPokémon}bw.html`,
  },
  {
    desde: 17,
    hasta: 19,
    nombre: "Pocket Monsters: XY",
    periodo: "2013–2016",
    fuente: `${archivoPokémon}xy.html`,
  },
  {
    desde: 20,
    hasta: 22,
    nombre: "Pocket Monsters: Sun & Moon",
    periodo: "2016–2019",
    fuente: `${archivoPokémon}sm.html`,
  },
  {
    desde: 23,
    hasta: 25,
    nombre: "Pocket Monsters (2019)",
    periodo: "2019–2023",
    fuente: `${archivoPokémon}pokemon2019.html`,
  },
] as const;

const plataformasEspaña: Record<
  number,
  DisponibilidadTemporada["plataformas"]
> = {
  22: [
    {
      id: "atresplayer-es-pokemon-s22",
      nombre: "Atresplayer",
      logoUrl: atresLogo,
      pais: "España",
      codigoPais: "ES",
      idiomas: "No especificados en la ficha oficial",
      enlaceOficial:
        "https://www.atresplayer.com/kidz/series-infantiles/pokemon/temporada-22-sol-y-luna-ultraleyendas/capitulo-3-el-volcan-wela-graveler-golem-y-el-montanero_5cc2ea847ed1a81173c0bb1a/",
      estado: "Disponible",
      detalle:
        "Disponibilidad parcial: JustWatch lista 42 de los 54 episodios de esta temporada.",
      fuenteVerificacion:
        "https://www.justwatch.com/es/serie/pokemon/temporada-22",
      fechaVerificacion,
    },
  ],
  23: [
    {
      id: "atresplayer-es-pokemon-s23",
      nombre: "Atresplayer",
      logoUrl: atresLogo,
      pais: "España",
      codigoPais: "ES",
      idiomas: "No especificados en la ficha oficial",
      enlaceOficial:
        "https://www.atresplayer.com/kidz/series-infantiles/pokemon/temporada-23-viajes/capitulo-1-conociendo-a-pikachu_68adce8676325d00070c8b51/",
      estado: "Disponible",
      detalle:
        "48 de 48 episodios listados por JustWatch en la consulta del 04/12/2026.",
      fuenteVerificacion:
        "https://www.justwatch.com/es/serie/pokemon/temporada-23",
      fechaVerificacion,
    },
  ],
  24: [
    {
      id: "atresplayer-es-pokemon-s24",
      nombre: "Atresplayer",
      logoUrl: atresLogo,
      pais: "España",
      codigoPais: "ES",
      idiomas: "No especificados en la ficha oficial",
      enlaceOficial:
        "https://www.atresplayer.com/kidz/series-infantiles/pokemon/temporada-24-viajes-maestros/capitulo-1-entrenar-o-no-entrenar_68af321d76325d00070c931a/",
      estado: "Disponible",
      detalle:
        "42 de 42 episodios listados por JustWatch en la consulta del 04/12/2026.",
      fuenteVerificacion:
        "https://www.justwatch.com/es/serie/pokemon/temporada-24",
      fechaVerificacion,
    },
  ],
  25: [
    {
      id: "atresplayer-es-pokemon-s25",
      nombre: "Atresplayer",
      logoUrl: atresLogo,
      pais: "España",
      codigoPais: "ES",
      idiomas: "No especificados en la ficha oficial",
      enlaceOficial:
        "https://www.atresplayer.com/kidz/series-infantiles/pokemon/temporada-25-viajes-definitivos/capitulo-1-el-tren-espectral_68af50f31daf4f0007b28c5b/",
      estado: "Disponible",
      detalle:
        "54 de 54 episodios listados por JustWatch en la consulta del 04/12/2026.",
      fuenteVerificacion:
        "https://www.justwatch.com/es/serie/pokemon/temporada-25",
      fechaVerificacion,
    },
  ],
};

export const disponibilidadInicialPorTemporada: Record<
  string,
  DisponibilidadTemporada
> = Object.fromEntries([
  ...arcosOriginales.flatMap((arc) =>
    Array.from({ length: arc.hasta - arc.desde + 1 }, (_, index) => {
      const numero = arc.desde + index;
      return [
        `temporada-${numero}`,
        {
          ...emptyAvailability(),
          paisEstreno: "Japón",
          codigoPaisEstreno: "JP",
          arcoOriginal: arc.nombre,
          periodoArcoOriginal: arc.periodo,
          fuentePeriodoOriginal: archivoPokémon,
          fuenteOficial: arc.fuente,
          notaEmisionOriginal:
            "La web oficial japonesa agrupa el anime por arcos y años, no por el número de temporada internacional de esta ficha. El periodo indicado corresponde al arco completo, no a fechas exactas de esta temporada.",
          plataformas: plataformasEspaña[numero] ?? [],
        },
      ] as const;
    }),
  ),
  ...[26, 27, 28, 29].map((numero) => [
    `temporada-${numero}`,
    {
      ...emptyAvailability(),
      paisEstreno: "Japón",
      codigoPaisEstreno: "JP",
      canalEstreno: "TV Tokyo",
      arcoOriginal: "Pocket Monsters (serie actual)",
      fuenteOficial: tvTokyoHorizons,
      notaEmisionOriginal:
        "TV Tokyo confirma la emisión de la serie japonesa actual. La temporada internacional de esta ficha no tiene una correspondencia japonesa 1:1 ni una fecha de estreno individual confirmada.",
    },
  ]),
]);

function emptyAvailability(): DisponibilidadTemporada {
  return {
    nombreOficial: "",
    fechaEstreno: "",
    paisEstreno: "",
    codigoPaisEstreno: "",
    canalEstreno: "",
    fechaFinalizacion: "",
    estadoEmision: "Sin información confirmada",
    fuenteOficial: "",
    plataformas: [],
  };
}
