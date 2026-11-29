import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import serie from "../data/serie.json";
import type { CatalogoSerie } from "../data/serie";
import { useProgress } from "../hooks/useProgress";
import {
  formatDuration,
  getRecentEpisodes,
  getNextEpisode,
  getProgressPercentage,
  getRemainingMinutes,
  getSeenEpisodeCount,
  markEpisode,
} from "../lib/progreso";
import { fetchPokemonSummary, type PokemonSummary } from "../lib/pokeapi";
import { getEpisodeTitle } from "../lib/i18n";
import { useLocale } from "../hooks/useLocale";
import { useAchievements } from "../hooks/useAchievements";
import {
  achievements,
  animeAchievementRegions,
  regionAchievementId,
} from "../lib/logros";

export function InicioPage() {
  const catalogo = serie as CatalogoSerie;
  const [progress, setProgress] = useProgress();
  const { locale } = useLocale();
  const { state: achievementState } = useAchievements();
  const episodios = catalogo.temporadas.reduce(
    (total, temporada) => total + temporada.episodios.length,
    0,
  );
  const percentage = getProgressPercentage(catalogo, progress);
  const seen = getSeenEpisodeCount(catalogo, progress);
  const next = getNextEpisode(catalogo, progress);
  const nextTitle = next ? getEpisodeTitle(next, locale) : null;
  const nextSeason = next
    ? catalogo.temporadas.find((season) =>
        season.episodios.some((episode) => episode.id === next.id),
      )
    : undefined;
  const remaining = getRemainingMinutes(catalogo, progress);
  const [pokemonDay, setPokemonDay] = useState<PokemonSummary | null>(null);
  const recentEpisodes = getRecentEpisodes(catalogo, progress);
  const achievementTitles = new Map([
    ...achievements.map(
      (achievement) => [achievement.id, achievement.title] as const,
    ),
    ...animeAchievementRegions.map(
      (region) =>
        [regionAchievementId(region), `Maestro de ${region}`] as const,
    ),
  ]);
  const recentAchievements = Object.entries(achievementState.unlockedAt)
    .map(([id, unlockedAt]) => ({
      id,
      title: achievementTitles.get(id),
      unlockedAt,
    }))
    .filter(
      (item) =>
        Boolean(item.title) && Number.isFinite(Date.parse(item.unlockedAt)),
    )
    .sort((first, second) => second.unlockedAt.localeCompare(first.unlockedAt))
    .slice(0, 3);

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
          {nextSeason && (
            <p className="mt-2 text-sm text-slate-300">
              Temporada {nextSeason.numero} · {nextSeason.region}
            </p>
          )}
          {nextTitle?.pending && (
            <p className="mt-2 text-sm text-amber-200">
              No hay un título verificado para este idioma; se muestra una
              versión disponible.
            </p>
          )}
          <p className="mt-2 text-sm text-slate-300">
            {next.duracion > 0
              ? `${next.duracion} minutos`
              : "Duración pendiente"}
          </p>
          <button
            type="button"
            onClick={() => setProgress(markEpisode(progress, next.id))}
            className="mt-5 min-h-12 w-full rounded-2xl bg-rose-500 px-5 py-3 font-bold text-white hover:bg-rose-400"
          >
            Marcar como visto y pasar al siguiente
          </button>
        </div>
      )}
      {!next && (
        <div className="mb-6 rounded-3xl bg-slate-950 p-6 text-white shadow-xl dark:bg-rose-950">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-300">
            Continuar viendo
          </p>
          <h1 className="mt-2 text-2xl font-black">
            Has completado todos los episodios catalogados
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Puedes revisar las películas y especiales en tu progreso.
          </p>
          <NavLink
            to="/peliculas"
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-rose-500 px-4 font-bold text-white"
          >
            Ir a películas
          </NavLink>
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

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-black">Actividad reciente</h2>
          {recentEpisodes.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              Los episodios que marques como vistos aparecerán aquí.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {recentEpisodes.map(({ episode, season, seenAt }) => (
                <li
                  key={episode.id}
                  className="flex items-start justify-between gap-3 text-sm"
                >
                  <div>
                    <p className="font-bold">
                      {getEpisodeTitle(episode, locale).title}
                    </p>
                    <p className="text-xs text-slate-500">
                      T{season.numero} · {season.region} · E
                      {episode.numeroTemporada}
                    </p>
                  </div>
                  <time
                    className="shrink-0 text-xs text-slate-500"
                    dateTime={seenAt}
                  >
                    {new Date(seenAt).toLocaleDateString(locale)}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-black">Últimos logros del anime</h2>
          {recentAchievements.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              Tus logros desbloqueados aparecerán aquí.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {recentAchievements.map((achievement) => (
                <li
                  key={achievement.id}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="font-bold">{achievement.title}</span>
                  <time
                    className="shrink-0 text-xs text-slate-500"
                    dateTime={achievement.unlockedAt}
                  >
                    {new Date(achievement.unlockedAt).toLocaleDateString(
                      locale,
                    )}
                  </time>
                </li>
              ))}
            </ul>
          )}
          <NavLink
            to="/logros"
            className="mt-4 inline-flex min-h-10 items-center text-sm font-bold text-rose-600"
          >
            Ver todos los logros
          </NavLink>
        </section>
      </div>

      <section className="mt-6">
        <h2 className="font-black">Accesos rápidos</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Progreso", "/progreso"],
            ["Películas", "/peliculas"],
            ["Pokédex", "/pokedex"],
            ["Colecciones TCG", "/colecciones"],
          ].map(([label, to]) => (
            <NavLink
              key={to}
              to={to}
              className="flex min-h-14 items-center justify-center rounded-xl border border-slate-200 bg-white p-3 text-center text-sm font-bold dark:border-slate-800 dark:bg-slate-900"
            >
              {label}
            </NavLink>
          ))}
        </div>
      </section>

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
