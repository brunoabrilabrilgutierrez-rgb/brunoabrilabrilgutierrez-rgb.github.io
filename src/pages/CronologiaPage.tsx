import { NavLink } from "react-router-dom";
import serie from "../data/serie.json";
import { getMovieTitle, type CatalogoSerie } from "../data/serie";
import { useProgress } from "../hooks/useProgress";
import { useSeriesEdition } from "../hooks/useSeriesEdition";
import { getEditionEpisodes } from "../lib/episodeEdition";
import { isValidSeenAt } from "../lib/progreso";

export function CronologiaPage() {
  const catalogo = serie as CatalogoSerie;
  const [progress] = useProgress();
  const { edition } = useSeriesEdition();
  const moviesAfterSeason = (seasonNumber: number) =>
    catalogo.peliculas.filter(
      (movie) => movie.temporadaDespues === seasonNumber,
    );

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black">Cronología del anime</h1>
      <div className="mt-6 space-y-3">
        {catalogo.temporadas.map((season) => {
          const visibleEpisodes = getEditionEpisodes(
            season.numero,
            season.episodios,
            edition,
          );
          const seen = visibleEpisodes.filter((episode) =>
            isValidSeenAt(progress.episodes[episode.id]?.seenAt),
          ).length;
          const percentage =
            visibleEpisodes.length === 0
              ? 0
              : Math.round((seen / visibleEpisodes.length) * 100);
          return (
            <div key={season.id}>
              <NavLink
                to={`/cronologia/${season.id}`}
                className="block rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold text-rose-600">
                      Temporada {season.numero} · {season.region}
                    </p>
                    <h2 className="mt-1 font-black">{season.nombre}</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {season.anoInicio}–{season.anoFin} · {seen}/
                      {visibleEpisodes.length} episodios
                    </p>
                  </div>
                  <span className="text-sm font-black">{percentage}%</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-rose-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </NavLink>
              {moviesAfterSeason(season.numero).map((movie) => (
                <NavLink
                  key={movie.id}
                  to="/peliculas"
                  className="mt-2 flex items-center justify-between rounded-2xl border border-violet-300 bg-violet-50 px-4 py-3 text-sm dark:border-violet-900 dark:bg-violet-950/30"
                >
                  <span>
                    <span className="mr-2 font-black text-violet-700 dark:text-violet-300">
                      Película
                    </span>
                    {getMovieTitle(movie)}
                  </span>
                  <span className="text-xs text-slate-500">
                    {isValidSeenAt(progress.movies[movie.id]?.seenAt)
                      ? "Vista ✓"
                      : "Pendiente"}
                  </span>
                </NavLink>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
