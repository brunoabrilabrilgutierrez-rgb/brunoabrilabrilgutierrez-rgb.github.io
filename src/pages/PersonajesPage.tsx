import { useState } from "react";
import { NavLink } from "react-router-dom";
import characters from "../data/personajes.json";
import type { CharacterData } from "../data/personajes";
import { useWorldFavorites } from "../hooks/useWorldFavorites";

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

export function PersonajesPage() {
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("");
  const [role, setRole] = useState("");
  const [season, setSeason] = useState("");
  const [favorites, setFavorites] = useWorldFavorites();

  const regions = [
    ...new Set((characters as CharacterData[]).map((item) => item.region)),
  ].sort();
  const roles = [
    ...new Set((characters as CharacterData[]).map((item) => item.role)),
  ].sort();

  const filtered = (characters as CharacterData[]).filter((character) => {
    const hay = normalize(`${character.name} ${character.pokemon.join(" ")}`);
    return (
      (!search || hay.includes(normalize(search))) &&
      (!region || character.region === region) &&
      (!role || character.role === role) &&
      (!season || character.seasons.includes(Number(season)))
    );
  });

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black">Personajes</h1>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="sr-only" htmlFor="buscar-personaje">
          Buscar personaje
        </label>
        <input
          id="buscar-personaje"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Nombre o Pokémon"
          className="min-h-12 rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-900"
        />
        <select
          aria-label="Región"
          value={region}
          onChange={(event) => setRegion(event.target.value)}
          className="min-h-12 rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="">Todas las regiones</option>
          {regions.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select
          aria-label="Rol"
          value={role}
          onChange={(event) => setRole(event.target.value)}
          className="min-h-12 rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="">Todos los roles</option>
          {roles.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select
          aria-label="Temporada"
          value={season}
          onChange={(event) => setSeason(event.target.value)}
          className="min-h-12 rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="">Todas las temporadas</option>
          {Array.from({ length: 29 }).map((_, index) => (
            <option key={index + 1} value={index + 1}>
              Temporada {index + 1}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
          Ningún personaje coincide con los filtros.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((character) => (
            <article
              key={character.id}
              className="relative rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                type="button"
                aria-label={
                  favorites.characters[character.id]
                    ? `Quitar ${character.name} de favoritos`
                    : `Añadir ${character.name} a favoritos`
                }
                onClick={() =>
                  setFavorites({
                    ...favorites,
                    characters: {
                      ...favorites.characters,
                      [character.id]: !favorites.characters[character.id],
                    },
                  })
                }
                className="absolute right-3 top-3 h-10 w-10 rounded-full text-lg"
              >
                {favorites.characters[character.id] ? "★" : "☆"}
              </button>
              <NavLink to={`/personajes/${character.id}`}>
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-2xl font-black text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                  {character.name.charAt(0)}
                </div>
                <h2 className="mt-3 font-black">{character.name}</h2>
                <p className="mt-1 text-xs text-slate-500">
                  {character.role} · {character.region}
                </p>
              </NavLink>
              {character.pending && (
                <p className="mt-2 text-xs text-amber-700">
                  dato pendiente de revisar
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
