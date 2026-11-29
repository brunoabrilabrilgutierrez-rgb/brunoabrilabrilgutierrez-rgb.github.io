import { useState } from "react";
import { NavLink } from "react-router-dom";
import regions from "../data/regiones.json";
import serie from "../data/serie.json";
import type { RegionData } from "../data/regiones";
import type { CatalogoSerie } from "../data/serie";
import { useProgress } from "../hooks/useProgress";
import { isValidSeenAt } from "../lib/progreso";
import { useWorldFavorites } from "../hooks/useWorldFavorites";

export function RegionesPage() {
  const catalog = serie as CatalogoSerie;
  const [progress] = useProgress();
  const [favorites, setFavorites] = useWorldFavorites();
  const [search, setSearch] = useState("");

  const filtered = (regions as RegionData[]).filter((region) =>
    region.name
      .toLocaleLowerCase("es")
      .includes(search.toLocaleLowerCase("es")),
  );

  const regionProgress = (region: RegionData) => {
    const seasons = catalog.temporadas.filter((season) =>
      region.seasonIds.includes(season.numero),
    );
    if (seasons.length === 0) return 0;
    const seen = seasons.reduce(
      (sum, season) =>
        sum +
        season.episodios.filter((episode) =>
          isValidSeenAt(progress.episodes[episode.id]?.seenAt),
        ).length,
      0,
    );
    const total = seasons.reduce(
      (sum, season) => sum + season.episodios.length,
      0,
    );
    return total === 0 ? 0 : Math.round((seen / total) * 100);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black">Regiones</h1>
      <label className="sr-only" htmlFor="buscar-region">
        Buscar región
      </label>
      <input
        id="buscar-region"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Buscar región"
        className="mt-5 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-900"
      />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((region) => {
          const percentage = regionProgress(region);
          return (
            <article
              key={region.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              style={{ borderTopColor: region.color, borderTopWidth: 4 }}
            >
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <NavLink to={`/regiones/${region.id}`}>
                    <p className="text-xs font-bold text-slate-500">
                      Región Pokémon
                    </p>
                    <h2 className="mt-1 text-xl font-black">{region.name}</h2>
                  </NavLink>
                  <button
                    type="button"
                    aria-label={
                      favorites.regions[region.id]
                        ? `Quitar ${region.name} de favoritos`
                        : `Añadir ${region.name} a favoritos`
                    }
                    onClick={() =>
                      setFavorites({
                        ...favorites,
                        regions: {
                          ...favorites.regions,
                          [region.id]: !favorites.regions[region.id],
                        },
                      })
                    }
                    className="h-10 w-10 rounded-full text-lg"
                  >
                    {favorites.regions[region.id] ? "★" : "☆"}
                  </button>
                </div>
                {region.pending && (
                  <p className="mt-2 text-xs text-amber-700">
                    dato pendiente de revisar
                  </p>
                )}
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${percentage}%`,
                      background: region.color,
                    }}
                  />
                </div>
                <p className="mt-2 text-sm text-slate-500">
                  Progreso del anime: {percentage}%
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
