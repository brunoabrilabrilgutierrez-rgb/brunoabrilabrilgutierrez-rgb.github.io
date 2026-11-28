import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import serie from "../data/serie.json";
import type { CatalogoSerie } from "../data/serie";
import { useProgress } from "../hooks/useProgress";
import {
  formatDuration,
  getNextEpisode,
  getProgressPercentage,
  getRemainingMinutes,
  getSeenEpisodeCount,
  markEpisode,
} from "../lib/progreso";
import { fetchPokemonSummary, type PokemonSummary } from "../lib/pokeapi";
import { getEpisodeTitle } from "../lib/i18n";
import { useLocale } from "../hooks/useLocale";

export function InicioPage() {
  const catalogo = serie as CatalogoSerie;
  const [progress, setProgress] = useProgress();
  const { locale } = useLocale();
  const episodios = catalogo.temporadas.reduce(
    (total, temporada) => total + temporada.episodios.length,
    0,
  );
  const percentage = getProgressPercentage(catalogo, progress);
  const seen = getSeenEpisodeCount(catalogo, progress);
  const next = getNextEpisode(catalogo, progress);
  const nextTitle = next ? getEpisodeTitle(next, locale) : null;
  const remaining = getRemainingMinutes(catalogo, progress);
  const [pokemonDay, setPokemonDay] = useState<PokemonSummary | null>(null);

  useEffect(() => {
    let active = true;
    const seed = Number(
      new Date().toISOString().slice(0, 10).replaceAll("-", ""),
    );
    const id = (seed % 1025) + 1;
    fetchPokemonSummary(
      `pokemon-${id}`,
      `https://pokeapi.co/api/v2/pokemon/${id}`,
    )
      .then((item) => {
        if (active) setPokemonDay(item);
      })
      .catch(() => {
        if (active) setPokemonDay(null);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {next && (
        <div className="mb-6 rounded-3xl bg-slate-950 p-6 text-white shadow-xl dark:bg-rose-950">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-300">
            Continuar viendo
          </p>
          <h1 className="mt-2 text-2xl font-black">
            Episodio {next.numeroGlobal}: {nextTitle?.title ?? next.titulo}
          </h1>
          {(next.pendiente || nextTitle?.pending) && (
            <p className="mt-2 text-sm text-amber-200">
              dato pendiente de revisar
            </p>
          )}
          <p className="mt-2 text-sm text-slate-300">{next.duracion} minutos</p>
          <button
            type="button"
            onClick={() => setProgress(markEpisode(progress, next.id))}
            className="mt-5 min-h-12 w-full rounded-2xl bg-rose-500 px-5 py-3 font-bold text-white hover:bg-rose-400"
          >
            Marcar como visto y pasar al siguiente
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-6 dark:border-slate-800">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                Progreso total
              </p>
              <p className="mt-1 text-3xl font-black">{percentage}%</p>
            </div>
            <p className="text-sm text-slate-500">
              {seen}/{episodios} episodios
            </p>
          </div>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-rose-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Tiempo restante estimado: {formatDuration(remaining)}
          </p>
        </div>

        <dl className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-slate-800">
          <div className="px-3 py-6 text-center">
            <dt className="text-xs text-slate-500">Temporadas</dt>
            <dd className="mt-1 text-2xl font-black">
              {catalogo.temporadas.length}
            </dd>
          </div>
          <div className="px-3 py-6 text-center">
            <dt className="text-xs text-slate-500">Episodios</dt>
            <dd className="mt-1 text-2xl font-black">{episodios}</dd>
          </div>
          <div className="px-3 py-6 text-center">
            <dt className="text-xs text-slate-500">Películas</dt>
            <dd className="mt-1 text-2xl font-black">
              {catalogo.peliculas.length}
            </dd>
          </div>
        </dl>
      </div>

      <NavLink
        to="/cronologia"
        className="mt-6 flex min-h-14 items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 font-bold dark:border-slate-800 dark:bg-slate-900"
      >
        Abrir cronología <span aria-hidden="true">→</span>
      </NavLink>

      {pokemonDay && (
        <NavLink
          to={`/pokedex/${pokemonDay.id}`}
          className="mt-4 flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          {pokemonDay.sprite && (
            <img
              src={pokemonDay.sprite}
              alt=""
              loading="lazy"
              className="h-20 w-20 object-contain"
            />
          )}
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-600">
              Pokémon del día
            </p>
            <p className="mt-1 text-xl font-black">{pokemonDay.spanishName}</p>
          </div>
        </NavLink>
      )}
    </section>
  );
}
