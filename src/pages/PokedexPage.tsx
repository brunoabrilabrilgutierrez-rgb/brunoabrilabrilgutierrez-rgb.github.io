import { useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import { usePokedexProgress } from "../hooks/usePokedex";
import {
  fetchPokemonList,
  fetchPokemonSummary,
  type PokemonSummary,
} from "../lib/pokeapi";

const typeNames: Record<string, string> = {
  normal: "Normal",
  fire: "Fuego",
  water: "Agua",
  electric: "Eléctrico",
  grass: "Planta",
  ice: "Hielo",
  fighting: "Lucha",
  poison: "Veneno",
  ground: "Tierra",
  flying: "Volador",
  psychic: "Psíquico",
  bug: "Bicho",
  rock: "Roca",
  ghost: "Fantasma",
  dragon: "Dragón",
  dark: "Siniestro",
  steel: "Acero",
  fairy: "Hada",
};

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

export function PokedexPage() {
  const [list, setList] = useState<{ name: string; url: string; id: number }[]>(
    [],
  );
  const [pokemon, setPokemon] = useState<PokemonSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [generation, setGeneration] = useState("");
  const [region, setRegion] = useState("");
  const [sort, setSort] = useState("number");
  const [pokedexProgress, setPokedexProgress] = usePokedexProgress();

  useEffect(() => {
    let active = true;
    fetchPokemonList()
      .then(async (items) => {
        if (!active) return;
        setList(items);
        const first = await Promise.all(
          items
            .slice(0, 60)
            .map((item) => fetchPokemonSummary(item.name, item.url)),
        );
        if (active) setPokemon(first);
      })
      .catch((reason) => {
        if (active) {
          setError(
            reason instanceof Error
              ? `${reason.message}. Comprueba tu conexión e inténtalo de nuevo.`
              : "No se pudo cargar la Pokédex.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadAttempt]);

  const loadMore = async () => {
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const next = list.slice(pokemon.length, pokemon.length + 60);
      const items = await Promise.all(
        next.map((item) => fetchPokemonSummary(item.name, item.url)),
      );
      setPokemon((current) => [...current, ...items]);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? `${reason.message}. Comprueba tu conexión e inténtalo de nuevo.`
          : "No se pudieron cargar más Pokémon.",
      );
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const items = pokemon.filter((item) => {
      const matchesSearch =
        !search ||
        normalize(item.spanishName).includes(normalize(search)) ||
        normalize(item.name).includes(normalize(search));
      const matchesType = !type || item.types.includes(type);
      const matchesGeneration =
        !generation || item.generation === Number(generation);
      const matchesRegion = !region || item.region === region;
      return matchesSearch && matchesType && matchesGeneration && matchesRegion;
    });
    return [...items].sort((a, b) => {
      if (sort === "name") {
        return a.spanishName.localeCompare(b.spanishName, "es");
      }
      if (sort === "stats") {
        const statsA = Object.values(a.stats).reduce(
          (sum, value) => sum + value,
          0,
        );
        const statsB = Object.values(b.stats).reduce(
          (sum, value) => sum + value,
          0,
        );
        return statsB - statsA;
      }
      return a.id - b.id;
    });
  }, [generation, pokemon, region, search, sort, type]);

  const markFavorite = (id: number) => {
    setPokedexProgress({
      ...pokedexProgress,
      favorites: {
        ...pokedexProgress.favorites,
        [id]: !pokedexProgress.favorites[id],
      },
    });
  };

  const favoriteCount = Object.values(pokedexProgress.favorites).filter(
    Boolean,
  ).length;

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-rose-600">
            Datos desde PokéAPI
          </p>
          <h1 className="mt-1 text-3xl font-black">Pokédex</h1>
        </div>
        <p className="rounded-xl bg-slate-100 px-3 py-2 text-sm dark:bg-slate-900">
          {favoriteCount} favoritos ·{" "}
          {Object.values(pokedexProgress.seen).filter(Boolean).length}/1025
          vistos
        </p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label className="sr-only" htmlFor="buscar-pokemon">
          Buscar Pokémon
        </label>
        <input
          id="buscar-pokemon"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar Pokémon"
          className="min-h-12 rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-900"
        />
        <select
          aria-label="Tipo"
          value={type}
          onChange={(event) => setType(event.target.value)}
          className="min-h-12 rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="">Todos los tipos</option>
          {Object.entries(typeNames).map(([key, name]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
        <select
          aria-label="Generación"
          value={generation}
          onChange={(event) => setGeneration(event.target.value)}
          className="min-h-12 rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="">Todas las generaciones</option>
          {Array.from({ length: 9 }).map((_, index) => (
            <option key={index + 1} value={index + 1}>
              Generación {index + 1}
            </option>
          ))}
        </select>
        <select
          aria-label="Región"
          value={region}
          onChange={(event) => setRegion(event.target.value)}
          className="min-h-12 rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="">Todas las regiones</option>
          {[
            "Kanto",
            "Johto",
            "Hoenn",
            "Sinnoh",
            "Teselia",
            "Kalos",
            "Alola",
            "Galar",
            "Paldea",
          ].map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select
          aria-label="Orden"
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          className="min-h-12 rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="number">Número</option>
          <option value="name">Nombre</option>
          <option value="stats">Estadísticas</option>
        </select>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-800 dark:bg-rose-950/30 dark:text-rose-200"
        >
          {error}
          {list.length === 0 && (
            <button
              type="button"
              onClick={() => {
                setError("");
                setLoading(true);
                setLoadAttempt((attempt) => attempt + 1);
              }}
              className="ml-3 font-bold underline"
            >
              Reintentar
            </button>
          )}
        </div>
      )}

      {loading && pokemon.length === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
          Cargando Pokémon…
        </div>
      )}

      {!loading && pokemon.length === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-8 text-center">
          No hay datos disponibles sin conexión. Inténtalo de nuevo con
          internet.
        </div>
      )}

      {filtered.length === 0 && pokemon.length > 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
          Ningún Pokémon coincide con los filtros.
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <button
              type="button"
              aria-label={
                pokedexProgress.favorites[item.id]
                  ? `Quitar ${item.spanishName} de favoritos`
                  : `Añadir ${item.spanishName} a favoritos`
              }
              onClick={() => markFavorite(item.id)}
              className="absolute right-3 top-3 z-10 h-10 w-10 rounded-full bg-white/90 text-lg shadow dark:bg-slate-950/90"
            >
              {pokedexProgress.favorites[item.id] ? "★" : "☆"}
            </button>
            <NavLink to={`/pokedex/${item.id}`} className="block text-center">
              {item.sprite ? (
                <img
                  src={item.sprite}
                  alt=""
                  loading="lazy"
                  className="mx-auto h-32 w-32 object-contain"
                />
              ) : (
                <div className="mx-auto h-32 w-32 rounded-full bg-slate-100 dark:bg-slate-800" />
              )}
              <p className="text-xs font-bold text-slate-500">
                N.º {String(item.id).padStart(4, "0")}
              </p>
              <h2 className="mt-1 truncate font-black">{item.spanishName}</h2>
            </NavLink>
            <div className="mt-2 flex justify-center gap-1">
              {item.types.map((pokemonType) => (
                <span
                  key={pokemonType}
                  className="rounded-full bg-slate-100 px-2 py-1 text-xs font-bold dark:bg-slate-800"
                >
                  {typeNames[pokemonType] ?? pokemonType}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>

      {pokemon.length < list.length && list.length > 0 && (
        <button
          type="button"
          onClick={() => void loadMore()}
          disabled={loading}
          className="mx-auto mt-6 flex min-h-12 rounded-xl bg-rose-600 px-6 items-center font-bold text-white disabled:opacity-60"
        >
          {loading ? "Cargando…" : error ? "Reintentar carga" : "Cargar más"}
        </button>
      )}
    </section>
  );
}
