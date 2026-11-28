import { useState } from "react";
import { NavLink } from "react-router-dom";
import characters from "../data/personajes.json";
import regions from "../data/regiones.json";
import serie from "../data/serie.json";
import type { CharacterData } from "../data/personajes";
import type { RegionData } from "../data/regiones";
import type { CatalogoSerie } from "../data/serie";
import type { PokedexProgress } from "../store/pokedex";
import type { WorldFavorites } from "../store/world";
import { storage } from "../lib/storage";
import { useProgress } from "../hooks/useProgress";

type Tab = "pokemon" | "personajes" | "regiones" | "episodios";

export function FavoritosPage() {
  const [tab, setTab] = useState<Tab>("pokemon");
  const catalog = serie as CatalogoSerie;
  const [progress] = useProgress();
  const pokedex = storage.read<PokedexProgress>("chronotrack.pokedex");
  const world = storage.read<WorldFavorites>("chronotrack.world-favorites");

  const favoriteIds = pokedex
    ? Object.entries(pokedex.favorites)
        .filter(([, value]) => value)
        .map(([id]) => Number(id))
    : [];
  const favoriteCharacters = (characters as CharacterData[]).filter(
    (character) => world?.characters[character.id],
  );
  const favoriteRegions = (regions as RegionData[]).filter(
    (region) => world?.regions[region.id],
  );
  const favoriteEpisodes = catalog.temporadas.flatMap((season) =>
    season.episodios.filter(
      (episode) =>
        progress.episodes[episode.id]?.favorite &&
        progress.episodes[episode.id]?.seenAt,
    ),
  );

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black">Favoritos</h1>
      <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
        {(
          [
            ["pokemon", "Pokémon"],
            ["personajes", "Personajes"],
            ["regiones", "Regiones"],
            ["episodios", "Episodios"],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`min-h-11 shrink-0 rounded-xl px-4 text-sm font-bold ${tab === key ? "bg-rose-600 text-white" : "border border-slate-300 dark:border-slate-700"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "pokemon" &&
        (favoriteIds.length === 0 ? (
          <EmptyFavorites text="Todavía no has añadido Pokémon a favoritos." />
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {favoriteIds.map((id) => (
              <NavLink
                key={id}
                to={`/pokedex/${id}`}
                className="rounded-2xl border border-slate-200 p-4 text-center font-black dark:border-slate-800"
              >
                Pokémon N.º {String(id).padStart(4, "0")}
              </NavLink>
            ))}
          </div>
        ))}

      {tab === "personajes" &&
        (favoriteCharacters.length === 0 ? (
          <EmptyFavorites text="Todavía no has añadido personajes a favoritos." />
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {favoriteCharacters.map((character) => (
              <NavLink
                key={character.id}
                to={`/personajes/${character.id}`}
                className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <p className="font-black">{character.name}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {character.role} · {character.region}
                </p>
              </NavLink>
            ))}
          </div>
        ))}

      {tab === "regiones" &&
        (favoriteRegions.length === 0 ? (
          <EmptyFavorites text="Todavía no has añadido regiones a favoritos." />
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {favoriteRegions.map((region) => (
              <NavLink
                key={region.id}
                to={`/regiones/${region.id}`}
                className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <p className="font-black">{region.name}</p>
                <p className="mt-1 text-xs text-slate-500">Ver región</p>
              </NavLink>
            ))}
          </div>
        ))}

      {tab === "episodios" &&
        (favoriteEpisodes.length === 0 ? (
          <EmptyFavorites text="Marca episodios como favoritos desde su temporada." />
        ) : (
          <div className="mt-5 space-y-2">
            {favoriteEpisodes.map((episode) => (
              <div
                key={episode.id}
                className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <p className="text-xs font-bold text-rose-600">
                  Episodio {episode.numeroGlobal}
                </p>
                <p className="mt-1 font-black">{episode.titulo}</p>
              </div>
            ))}
          </div>
        ))}
    </section>
  );
}

function EmptyFavorites({ text }: { text: string }) {
  return (
    <div className="mt-5 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
      {text}
    </div>
  );
}
