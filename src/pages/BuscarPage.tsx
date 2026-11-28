import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import characters from "../data/personajes.json";
import regions from "../data/regiones.json";
import serie from "../data/serie.json";
import type { CharacterData } from "../data/personajes";
import type { RegionData } from "../data/regiones";
import type {
  CatalogoSerie,
  EpisodioSerie,
  TemporadaSerie,
} from "../data/serie";
import { fetchPokemonList } from "../lib/pokeapi";

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

interface Result {
  id: string;
  title: string;
  subtitle: string;
  to: string;
}

export function BuscarPage() {
  const [query, setQuery] = useState("");
  const [pokemonNames, setPokemonNames] = useState<
    { id: number; name: string }[]
  >([]);
  const [error, setError] = useState("");
  const catalog = serie as CatalogoSerie;

  useEffect(() => {
    let active = true;
    fetchPokemonList()
      .then((items) => {
        if (active)
          setPokemonNames(
            items.map((item) => ({ id: item.id, name: item.name })),
          );
      })
      .catch((reason) => {
        if (active)
          setError(
            reason instanceof Error
              ? reason.message
              : "No se pudo buscar en la Pokédex.",
          );
      });
    return () => {
      active = false;
    };
  }, []);

  const hay = normalize(query);
  const results: Result[] = [];

  if (hay) {
    for (const item of pokemonNames) {
      if (normalize(item.name).includes(hay)) {
        results.push({
          id: `pokemon-${item.id}`,
          title: item.name.replaceAll("-", " "),
          subtitle: "Pokémon",
          to: `/pokedex/${item.id}`,
        });
      }
    }
    for (const character of characters as CharacterData[]) {
      if (
        normalize(`${character.name} ${character.pokemon.join(" ")}`).includes(
          hay,
        )
      ) {
        results.push({
          id: character.id,
          title: character.name,
          subtitle: `Personaje · ${character.region}`,
          to: `/personajes/${character.id}`,
        });
      }
    }
    for (const region of regions as RegionData[]) {
      if (normalize(region.name).includes(hay)) {
        results.push({
          id: region.id,
          title: region.name,
          subtitle: "Región",
          to: `/regiones/${region.id}`,
        });
      }
    }
    for (const season of catalog.temporadas as TemporadaSerie[]) {
      if (
        normalize(season.nombre).includes(hay) ||
        normalize(season.region).includes(hay)
      ) {
        results.push({
          id: season.id,
          title: season.nombre,
          subtitle: `Temporada ${season.numero}`,
          to: `/cronologia/${season.id}`,
        });
      }
      for (const episode of season.episodios as EpisodioSerie[]) {
        if (
          normalize(episode.titulo).includes(hay) ||
          `episodio ${episode.numeroGlobal}`.includes(hay)
        ) {
          results.push({
            id: episode.id,
            title: episode.titulo,
            subtitle: `Episodio ${episode.numeroGlobal} · ${season.nombre}`,
            to: `/cronologia/${season.id}`,
          });
        }
      }
    }
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black">Buscar</h1>
      <label className="sr-only" htmlFor="busqueda-global">
        Búsqueda global
      </label>
      <input
        id="busqueda-global"
        autoFocus
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Pokémon, personaje, región, temporada o episodio"
        className="mt-5 min-h-14 w-full rounded-2xl border border-slate-300 bg-white px-5 text-lg dark:border-slate-700 dark:bg-slate-900"
      />
      {error && (
        <p role="alert" className="mt-4 text-sm text-rose-600">
          {error}
        </p>
      )}
      {!query && (
        <p className="mt-6 text-center text-sm text-slate-500">
          Escribe para mostrar sugerencias.
        </p>
      )}
      {query && results.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
          Sin resultados para «{query}».
        </div>
      )}
      {results.length > 0 && (
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          {results.slice(0, 40).map((result) => (
            <NavLink
              key={result.id}
              to={result.to}
              className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"
            >
              <p className="font-black">{result.title}</p>
              <p className="mt-1 text-xs text-slate-500">{result.subtitle}</p>
            </NavLink>
          ))}
        </div>
      )}
    </section>
  );
}
