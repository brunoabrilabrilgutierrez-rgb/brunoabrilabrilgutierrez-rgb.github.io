export interface PokemonSummary {
  id: number;
  name: string;
  spanishName: string;
  types: string[];
  stats: Record<string, number>;
  sprite: string;
  generation: number;
  region: string;
  height: number;
  weight: number;
  abilities: string[];
  speciesUrl: string;
  detailUrl: string;
  forms: string[];
}

interface PokeListResponse {
  results: { name: string; url: string }[];
}

interface PokeDetail {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: { type: { name: string } }[];
  stats: { base_stat: number; stat: { name: string } }[];
  abilities: { ability: { name: string } }[];
  sprites: {
    front_default: string | null;
    other?: { "official-artwork"?: { front_default?: string | null } };
  };
  species: { name: string; url: string };
  forms: { name: string; url: string }[];
  is_default: boolean;
}

interface SpeciesDetail {
  names: { language: { name: string }; name: string }[];
  generation: { name: string; url: string };
  evolution_chain: { url: string };
  varieties: { is_default: boolean; pokemon: { name: string } }[];
}

export interface EvolutionPokemon {
  id: number;
  name: string;
}

const CACHE_KEY = "chronotrack.pokeapi.summary.";

function cacheKey(id: number) {
  return `${CACHE_KEY}${id}`;
}

function readCache(id: number): PokemonSummary | null {
  try {
    const value = localStorage.getItem(cacheKey(id));
    return value ? (JSON.parse(value) as PokemonSummary) : null;
  } catch {
    return null;
  }
}

function writeCache(summary: PokemonSummary) {
  try {
    localStorage.setItem(cacheKey(summary.id), JSON.stringify(summary));
  } catch {
    // The app remains usable if cache storage is full.
  }
}

export async function fetchWithCache(url: string) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`No se pudo cargar ${url}: ${response.status}`);
  }
  return response.json();
}

export async function fetchPokemonList(): Promise<
  { name: string; url: string; id: number }[]
> {
  const cacheKey = "chronotrack.pokeapi.list";
  let cached: string | null = null;
  try {
    cached = localStorage.getItem(cacheKey);
  } catch {
    // The catalog can still be fetched when browser storage is unavailable.
  }
  if (cached) {
    try {
      return JSON.parse(cached) as { name: string; url: string; id: number }[];
    } catch {
      try {
        localStorage.removeItem(cacheKey);
      } catch {
        // A bad cache entry is ignored; the network response remains usable.
      }
    }
  }
  const data = (await fetchWithCache(
    "https://pokeapi.co/api/v2/pokemon?limit=1025",
  )) as PokeListResponse;
  const list = data.results.map((item) => ({
    ...item,
    id: Number(item.url.split("/").filter(Boolean).at(-1)),
  }));
  try {
    localStorage.setItem(cacheKey, JSON.stringify(list));
  } catch {
    // The fetched catalog remains usable if browser storage is full.
  }
  return list;
}

export async function fetchPokemonSummary(
  name: string,
  url: string,
): Promise<PokemonSummary> {
  const id = Number(url.split("/").filter(Boolean).at(-1));
  const cached = readCache(id);
  if (cached) return cached;

  const detail = (await fetchWithCache(
    `https://pokeapi.co/api/v2/pokemon/${id}`,
  )) as PokeDetail;
  const species = (await fetchWithCache(detail.species.url).catch(
    () => null,
  )) as SpeciesDetail | null;

  const romanGeneration: Record<string, number> = {
    i: 1,
    ii: 2,
    iii: 3,
    iv: 4,
    v: 5,
    vi: 6,
    vii: 7,
    viii: 8,
    ix: 9,
  };
  const generationName =
    species?.generation.name.replace("generation-", "") ?? "i";
  const generationNumber = romanGeneration[generationName] ?? 1;
  const region =
    [
      "Kanto",
      "Johto",
      "Hoenn",
      "Sinnoh",
      "Teselia",
      "Kalos",
      "Alola",
      "Galar",
      "Paldea",
    ][generationNumber - 1] ?? "Hisui";

  const spanishName =
    species?.names.find((item) => item.language.name === "es")?.name ??
    name.replaceAll("-", " ");

  const summary: PokemonSummary = {
    id: detail.id,
    name: detail.name,
    spanishName,
    types: detail.types.map((item) => item.type.name),
    stats: Object.fromEntries(
      detail.stats.map((item) => [item.stat.name, item.base_stat]),
    ),
    sprite:
      detail.sprites.other?.["official-artwork"]?.front_default ??
      detail.sprites.front_default ??
      "",
    generation: generationNumber,
    region,
    height: detail.height,
    weight: detail.weight,
    abilities: detail.abilities.map((item) => item.ability.name),
    speciesUrl: detail.species.url,
    detailUrl: `https://pokeapi.co/api/v2/pokemon/${id}`,
    forms:
      species?.varieties
        .filter((variety) => !variety.is_default)
        .map((variety) => variety.pokemon.name) ?? [],
  };
  writeCache(summary);
  return summary;
}

export async function fetchPokemonDetail(id: number): Promise<
  PokemonSummary & {
    evolutionStages: EvolutionPokemon[][];
    weaknesses: string[];
    resistances: string[];
  }
> {
  const detail = (await fetchWithCache(
    `https://pokeapi.co/api/v2/pokemon/${id}`,
  )) as PokeDetail;
  const species = (await fetchWithCache(detail.species.url)) as SpeciesDetail;
  const summary = await fetchPokemonSummary(detail.name, detailUrl(detail.id));

  let evolutionStages: EvolutionPokemon[][] = [
    [{ id: summary.id, name: summary.spanishName }],
  ];
  try {
    const chain = (await fetchWithCache(species.evolution_chain.url)) as {
      chain: EvolutionNode;
    };
    evolutionStages = await loadEvolutionStages(chain.chain, summary);
  } catch {
    // Se mantiene el Pokémon actual si falla la cadena evolutiva.
  }

  const relations = calculateTypeRelations(summary.types);
  return {
    ...summary,
    evolutionStages,
    weaknesses: relations.weaknesses,
    resistances: relations.resistances,
  };
}

function detailUrl(id: number) {
  return `https://pokeapi.co/api/v2/pokemon/${id}`;
}

interface EvolutionNode {
  species: { name: string; url: string };
  evolves_to: EvolutionNode[];
}

async function loadEvolutionStages(
  root: EvolutionNode,
  currentPokemon: PokemonSummary,
): Promise<EvolutionPokemon[][]> {
  const stages: EvolutionNode[][] = [];
  let currentStage = [root];

  while (currentStage.length > 0) {
    stages.push(currentStage);
    currentStage = currentStage.flatMap((node) => node.evolves_to);
  }

  return Promise.all(
    stages.map((stage) =>
      Promise.all(
        stage.map(async (node) => {
          const id = Number(node.species.url.split("/").filter(Boolean).at(-1));
          const name =
            node.species.name === currentPokemon.name
              ? currentPokemon.spanishName
              : await fetchWithCache(node.species.url)
                  .then(
                    (data: SpeciesDetail) =>
                      data.names.find((item) => item.language.name === "es")
                        ?.name,
                  )
                  .catch(() => undefined);

          return {
            id,
            name: name ?? node.species.name.replaceAll("-", " "),
          };
        }),
      ),
    ),
  );
}

const typeChart: Record<string, { strong: string[]; weak: string[] }> = {
  normal: { strong: [], weak: ["rock", "steel"] },
  fire: {
    strong: ["grass", "ice", "bug", "steel"],
    weak: ["fire", "water", "rock", "dragon"],
  },
  water: {
    strong: ["fire", "ground", "rock"],
    weak: ["water", "grass", "dragon"],
  },
  electric: {
    strong: ["water", "flying"],
    weak: ["electric", "grass", "dragon"],
  },
  grass: {
    strong: ["water", "ground", "rock"],
    weak: ["fire", "grass", "poison", "flying", "bug", "dragon", "steel"],
  },
  ice: {
    strong: ["grass", "ground", "flying", "dragon"],
    weak: ["fire", "water", "ice", "steel"],
  },
  fighting: {
    strong: ["normal", "ice", "rock", "dark", "steel"],
    weak: ["poison", "flying", "psychic", "bug", "fairy"],
  },
  poison: {
    strong: ["grass", "fairy"],
    weak: ["poison", "ground", "rock", "ghost"],
  },
  ground: {
    strong: ["fire", "electric", "poison", "rock", "steel"],
    weak: ["grass", "bug"],
  },
  flying: {
    strong: ["grass", "fighting", "bug"],
    weak: ["electric", "rock", "steel"],
  },
  psychic: { strong: ["fighting", "poison"], weak: ["psychic", "steel"] },
  bug: {
    strong: ["grass", "psychic", "dark"],
    weak: ["fire", "fighting", "poison", "flying", "ghost", "steel", "fairy"],
  },
  rock: {
    strong: ["fire", "ice", "flying", "bug"],
    weak: ["fighting", "ground", "steel"],
  },
  ghost: { strong: ["psychic", "ghost"], weak: ["dark"] },
  dragon: { strong: ["dragon"], weak: ["steel"] },
  dark: { strong: ["psychic", "ghost"], weak: ["fighting", "dark", "fairy"] },
  steel: {
    strong: ["ice", "rock", "fairy"],
    weak: ["fire", "water", "electric", "steel"],
  },
  fairy: {
    strong: ["fighting", "dragon", "dark"],
    weak: ["fire", "poison", "steel"],
  },
};

export function calculateTypeRelations(types: string[]) {
  const defense: Record<string, number> = Object.fromEntries(
    Object.keys(typeChart).map((attacking) => [attacking, 1]),
  );
  for (const attacking of Object.keys(typeChart)) {
    for (const defending of types) {
      const chart = typeChart[attacking];
      if (chart.strong.includes(defending)) defense[attacking] *= 2;
      if (chart.weak.includes(defending)) defense[attacking] *= 0.5;
    }
  }
  return {
    weaknesses: Object.entries(defense)
      .filter(([, value]) => value > 1)
      .map(([type]) => type),
    resistances: Object.entries(defense)
      .filter(([, value]) => value < 1)
      .map(([type]) => type),
  };
}
