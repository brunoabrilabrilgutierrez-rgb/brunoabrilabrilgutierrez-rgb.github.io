import serie from "../data/serie.json";
import { getMovieTitle, type CatalogoSerie } from "../data/serie";
import { useProgress } from "../hooks/useProgress";
import { isValidSeenAt } from "../lib/progreso";

export function PeliculasPage() {
  const catalog = serie as CatalogoSerie;
  const [progress, setProgress] = useProgress();

  const toggleMovie = (id: string) => {
    if (
      isValidSeenAt(progress.movies[id]?.seenAt) &&
      !window.confirm("¿Desmarcar esta película como vista?")
    ) {
      return;
    }
    const movies = { ...progress.movies };
    if (isValidSeenAt(movies[id]?.seenAt)) delete movies[id];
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
          const seen = isValidSeenAt(progress.movies[movie.id]?.seenAt);
          const title = getMovieTitle(movie);
          return (
            <article
              key={movie.id}
              className={`rounded-2xl border p-5 ${seen ? "border-emerald-400 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30" : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-violet-600">
                    Película {movie.id.replace("pelicula-", "")} ·{" "}
                    {movie.ano > 0 ? movie.ano : "año pendiente"}
                  </p>
                  <h2 className="mt-1 text-lg font-black">{title}</h2>
                  {movie.posicionRecomendada !== "pendiente" && (
                    <p className="mt-2 text-sm text-slate-500">
                      {movie.posicionRecomendada}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label={
                    seen ? `Desmarcar ${title}` : `Marcar ${title} como vista`
                  }
                  onClick={() => toggleMovie(movie.id)}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 text-lg font-black ${seen ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 dark:border-slate-700"}`}
                >
                  {seen ? "✓" : ""}
                </button>
              </div>
              {movie.pendiente && (
                <p className="mt-3 text-xs text-amber-700 dark:text-amber-300">
                  Título y datos oficiales pendientes de verificar
                </p>
              )}
              {movie.duracion > 0 && (
                <p className="mt-2 text-xs text-slate-500">
                  {movie.duracion} minutos
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
