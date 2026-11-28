import serie from "../data/serie.json";
import type { CatalogoSerie } from "../data/serie";
import { useProgress } from "../hooks/useProgress";

export function PeliculasPage() {
  const catalog = serie as CatalogoSerie;
  const [progress, setProgress] = useProgress();

  const toggleMovie = (id: string) => {
    if (
      progress.movies[id] &&
      !window.confirm("¿Desmarcar esta película como vista?")
    ) {
      return;
    }
    const movies = { ...progress.movies };
    if (movies[id]) delete movies[id];
    else movies[id] = { seenAt: new Date().toISOString() };
    setProgress({ ...progress, movies });
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black">Películas</h1>
      <p className="mt-2 text-slate-500">
        Todas las películas de anime, más Detective Pikachu.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {catalog.peliculas.map((movie) => {
          const seen = Boolean(progress.movies[movie.id]);
          return (
            <article
              key={movie.id}
              className={`rounded-2xl border p-5 ${seen ? "border-emerald-400 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30" : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-violet-600">
                    Película {movie.id.replace("pelicula-", "")} · {movie.ano}
                  </p>
                  <h2 className="mt-1 text-lg font-black">{movie.tituloEs}</h2>
                  <p className="mt-2 text-sm text-slate-500">
                    {movie.posicionRecomendada}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={
                    seen
                      ? `Desmarcar ${movie.tituloEs}`
                      : `Marcar ${movie.tituloEs} como vista`
                  }
                  onClick={() => toggleMovie(movie.id)}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 text-lg font-black ${seen ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 dark:border-slate-700"}`}
                >
                  {seen ? "✓" : ""}
                </button>
              </div>
              {(movie.pendiente || movie.duracionPendiente) && (
                <p className="mt-3 text-xs text-amber-700">
                  dato pendiente de revisar
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
